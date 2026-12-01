import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/v1";
const LOGO_FILE = /^[0-9a-f-]{36}\.(png|jpg|webp)$/i;

/**
 * Relais public des logos d'entreprise téléversés : le navigateur les charge depuis l'origine de l'admin (donc depuis n'importe
 * quel appareil qui atteint l'admin) au lieu de l'adresse interne de l'API. Seuls les noms de fichier générés par la plateforme passent.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!LOGO_FILE.test(file)) return NextResponse.json({ message: "Logo introuvable." }, { status: 404 });

  try {
    const upstream = await fetch(`${API_URL}/assets/logos/${file}`, { cache: "force-cache" });
    if (!upstream.ok) return NextResponse.json({ message: "Logo introuvable." }, { status: 404 });
    return new NextResponse(await upstream.arrayBuffer(), {
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
        "cache-control": "public, max-age=86400",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ message: "Logo indisponible." }, { status: 502 });
  }
}
