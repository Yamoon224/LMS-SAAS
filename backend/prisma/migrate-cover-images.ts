/**
 * Héberge chez nous les images de couverture de formation qui pointent vers un site externe (Unsplash pour les formations
 * du seed) : chaque image est téléchargée, son vrai type (PNG, JPG, WebP) et sa taille (5 Mo) sont vérifiés, puis elle
 * est enregistrée sur le stockage local des logos (volume `uploads_data`) et servie par l'API sur
 * `<PUBLIC_ASSETS_BASE_URL>/<uuid>.<ext>`. `course.coverImageUrl` est alors remplacé par cette adresse.
 *
 * Idempotent : une couverture déjà hébergée chez nous n'est jamais retéléchargée ; une image en échec garde son ancienne
 * adresse (rien n'est modifié) et le script se termine avec le code 1 pour que l'échec se voie.
 *
 * Usage : ts-node --transpile-only prisma/migrate-cover-images.ts [--dry-run] [--host=a.com,b.com] [--all-hosts]
 *   --dry-run     liste ce qui serait migré, sans téléchargement ni écriture.
 *   --host=...    hôtes autorisés (défaut : COVER_MIGRATION_HOSTS, sinon images.unsplash.com).
 *   --all-hosts   tous les hôtes https publics (adresses privées, localhost, *.internal restent refusés).
 * Variables : DATABASE_URL, LOGO_STORAGE_DIR, PUBLIC_ASSETS_BASE_URL (obligatoire en production), API_PREFIX.
 */
import type { PrismaClient } from "@prisma/client";

import { detectImage, IMAGE_MAX_BYTES } from "../src/modules/tenants/domain/image-signature";
import {
  LocalLogoStorageAdapter,
  logoPublicBaseUrl,
} from "../src/modules/tenants/infrastructure/local-logo-storage.adapter";

export const DEFAULT_HOSTS = ["images.unsplash.com"];
const MAX_REDIRECTS = 3;
const DOWNLOAD_TIMEOUT_MS = 20_000;

export interface DownloadedImage {
  buffer: Buffer;
  extension: "png" | "jpg" | "webp";
}

export interface CoverRow {
  id: string;
  coverImageUrl: string;
}

export interface MigrationDeps {
  listCovers(): Promise<CoverRow[]>;
  /** N'écrit que si la couverture n'a pas changé entre-temps ; renvoie false sinon. */
  updateCover(id: string, previousUrl: string, hostedUrl: string): Promise<boolean>;
  download(url: string): Promise<DownloadedImage>;
  store(buffer: Buffer, extension: string): Promise<string>;
  /** Préfixe public de notre stockage (avec ou sans "/" final). */
  ownBaseUrl: string;
  /** Hôtes autorisés, ou "all" (tous les hôtes publics). */
  allowedHosts: string[] | "all";
  dryRun?: boolean;
  log?: (message: string) => void;
}

export interface MigrationReport {
  dryRun: boolean;
  migrated: number;
  alreadyHosted: number;
  outOfScope: number;
  failed: Array<{ courseId: string; url: string; reason: string }>;
}

function isPrivateIpv4(host: string): boolean {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  const a = Number(match[1]);
  const b = Number(match[2]);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Hôte qu'on refuse de joindre depuis le serveur : localhost, réseaux privés, noms internes (anti-SSRF de base). */
export function isForbiddenHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (host.includes(":")) return true; // IPv6 littérale : jamais utile pour une photo, refusée par prudence
  if (isPrivateIpv4(host)) return true;
  return !host.includes("."); // nom de service interne (ex. « postgres », « redis »)
}

async function readLimited(response: Response, maxBytes: number): Promise<Buffer> {
  if (!response.body) {
    const whole = Buffer.from(await response.arrayBuffer());
    if (whole.length > maxBytes) throw new Error("image trop volumineuse");
    return whole;
  }
  const chunks: Buffer[] = [];
  let total = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("image trop volumineuse");
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}

/** Télécharge une image https : redirections suivies à la main (chaque cible revérifiée), taille bornée, vrai type contrôlé. */
export async function downloadImage(
  url: string,
  options: { fetchImpl?: typeof fetch; maxBytes?: number; allowedHosts?: string[] | "all" } = {},
): Promise<DownloadedImage> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const maxBytes = options.maxBytes ?? IMAGE_MAX_BYTES;
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const parsed = new URL(current);
    if (parsed.protocol !== "https:") throw new Error("adresse non https");
    if (isForbiddenHost(parsed.hostname)) throw new Error(`hôte refusé (${parsed.hostname})`);
    const allowed = options.allowedHosts;
    if (hop > 0 && allowed && allowed !== "all" && !allowed.includes(parsed.hostname)) {
      throw new Error(`redirection vers un hôte non autorisé (${parsed.hostname})`);
    }
    const response = await fetchImpl(current, {
      redirect: "manual",
      headers: { Accept: "image/png,image/jpeg,image/webp,*/*;q=0.1" },
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error(`redirection ${response.status} sans destination`);
      current = new URL(location, current).toString();
      continue;
    }
    if (!response.ok) throw new Error(`réponse HTTP ${response.status}`);
    const declared = Number(response.headers.get("content-length") ?? 0);
    if (declared > maxBytes) throw new Error(`image trop volumineuse (${declared} octets)`);
    const buffer = await readLimited(response, maxBytes);
    const image = detectImage(buffer);
    if (!image) throw new Error("format non pris en charge (PNG, JPG ou WebP attendus)");
    return { buffer, extension: image.extension };
  }
  throw new Error("trop de redirections");
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

export async function migrateCoverImages(deps: MigrationDeps): Promise<MigrationReport> {
  const log = deps.log ?? (() => undefined);
  const prefix = `${deps.ownBaseUrl.replace(/\/+$/, "")}/`;
  const report: MigrationReport = {
    dryRun: Boolean(deps.dryRun),
    migrated: 0,
    alreadyHosted: 0,
    outOfScope: 0,
    failed: [],
  };
  // Une même photo partagée par plusieurs formations n'est téléchargée et stockée qu'une fois.
  const hostedByUrl = new Map<string, string>();

  for (const course of await deps.listCovers()) {
    const url = course.coverImageUrl;
    if (url.startsWith(prefix)) {
      report.alreadyHosted++;
      continue;
    }
    const host = hostOf(url);
    const inScope =
      host !== null && (deps.allowedHosts === "all" || deps.allowedHosts.includes(host));
    if (!inScope) {
      report.outOfScope++;
      log(`- ignorée (hôte hors périmètre) : ${url}`);
      continue;
    }
    if (deps.dryRun) {
      report.migrated++;
      log(`~ à migrer : ${url}`);
      continue;
    }
    try {
      let hosted = hostedByUrl.get(url);
      if (!hosted) {
        const image = await deps.download(url);
        hosted = await deps.store(image.buffer, image.extension);
        hostedByUrl.set(url, hosted);
      }
      if (await deps.updateCover(course.id, url, hosted)) {
        report.migrated++;
        log(`+ ${url} -> ${hosted}`);
      } else {
        log(`= couverture modifiée entre-temps, laissée telle quelle : ${course.id}`);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      report.failed.push({ courseId: course.id, url, reason });
      log(`! échec ${url} : ${reason}`);
    }
  }
  return report;
}

interface RunOptions {
  /** Limite aux formations d'une entreprise (le seed). */
  tenantId?: string;
  allowedHosts?: string[] | "all";
  dryRun?: boolean;
  log?: (message: string) => void;
}

/** Branche la migration sur Prisma et le stockage local des logos et images. */
export async function runCoverMigration(
  prisma: PrismaClient,
  options: RunOptions = {},
): Promise<MigrationReport> {
  if (process.env.NODE_ENV === "production" && !process.env.PUBLIC_ASSETS_BASE_URL) {
    throw new Error(
      "PUBLIC_ASSETS_BASE_URL est obligatoire en production (sinon les adresses écrites seraient inutilisables).",
    );
  }
  const allowedHosts = options.allowedHosts ?? DEFAULT_HOSTS;
  const storage = new LocalLogoStorageAdapter();
  return migrateCoverImages({
    listCovers: async () => {
      const rows = await prisma.course.findMany({
        where: {
          coverImageUrl: { not: null },
          ...(options.tenantId ? { tenantId: options.tenantId } : {}),
        },
        select: { id: true, coverImageUrl: true },
        orderBy: { createdAt: "asc" },
      });
      return rows.flatMap((row) =>
        row.coverImageUrl ? [{ id: row.id, coverImageUrl: row.coverImageUrl }] : [],
      );
    },
    updateCover: async (id, previousUrl, hostedUrl) => {
      const result = await prisma.course.updateMany({
        where: { id, coverImageUrl: previousUrl },
        data: { coverImageUrl: hostedUrl },
      });
      return result.count === 1;
    },
    download: (url) => downloadImage(url, { allowedHosts }),
    store: (buffer, extension) => storage.store(buffer, extension),
    ownBaseUrl: logoPublicBaseUrl(),
    allowedHosts,
    dryRun: options.dryRun,
    log: options.log,
  });
}

function parseArgs(argv: string[]): { dryRun: boolean; allowedHosts: string[] | "all" } {
  const hostArg = argv.find((arg) => arg.startsWith("--host="));
  const listed = (hostArg?.slice("--host=".length) ?? process.env.COVER_MIGRATION_HOSTS ?? "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);
  let allowedHosts: string[] | "all" = listed.length > 0 ? listed : DEFAULT_HOSTS;
  if (argv.includes("--all-hosts")) allowedHosts = "all";
  return { dryRun: argv.includes("--dry-run"), allowedHosts };
}

async function main(): Promise<void> {
  const { PrismaClient: Client } = await import("@prisma/client");
  const prisma = new Client();
  try {
    const { dryRun, allowedHosts } = parseArgs(process.argv.slice(2));
    const scope = allowedHosts === "all" ? "tous" : allowedHosts.join(", ");
    console.log(
      `Migration des couvertures (${dryRun ? "simulation" : "écriture"}), hôtes : ${scope}`,
    );
    const report = await runCoverMigration(prisma, { allowedHosts, dryRun, log: console.log });
    console.log(
      `Terminé : ${report.migrated} migrée(s), ${report.alreadyHosted} déjà hébergée(s), ` +
        `${report.outOfScope} hors périmètre, ${report.failed.length} échec(s).`,
    );
    if (report.failed.length > 0) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
