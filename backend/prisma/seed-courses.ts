import { PrismaClient, type Prisma } from "@prisma/client";

import { BUSINESS_FINANCE_COURSES } from "./seed-data/catalogue/business-finance";
import { CREATIVITE_DESIGN_COURSES } from "./seed-data/catalogue/creativite-design";
import { DEVELOPPEMENT_SANTE_METIERS_COURSES } from "./seed-data/catalogue/developpement-sante-metiers";
import { LANGUES_COMMUNICATION_COURSES } from "./seed-data/catalogue/langues-communication";
import { TECHNOLOGIE_COURSES } from "./seed-data/catalogue/technologie";
import { FIN_1_COURSES } from "./seed-data/catalogue/fin-1";
import { FIN_2_COURSES } from "./seed-data/catalogue/fin-2";
import { FIN_3_COURSES } from "./seed-data/catalogue/fin-3";
import { FIN_4_COURSES } from "./seed-data/catalogue/fin-4";
import { MGT_1_COURSES } from "./seed-data/catalogue/mgt-1";
import { MGT_2_COURSES } from "./seed-data/catalogue/mgt-2";
import { MGT_3_COURSES } from "./seed-data/catalogue/mgt-3";
import { MKT_1_COURSES } from "./seed-data/catalogue/mkt-1";
import { MKT_2_COURSES } from "./seed-data/catalogue/mkt-2";
import { MKT_3_COURSES } from "./seed-data/catalogue/mkt-3";
import { MKT_4_COURSES } from "./seed-data/catalogue/mkt-4";
import { COMMUNICATION } from "./seed-data/communication";
import { runCoverMigration } from "./migrate-cover-images";
import { DECISION_PROBLEMES } from "./seed-data/decision-problemes";
import { ENTREPRENEURIAT } from "./seed-data/entrepreneuriat";
import { FINANCE_NON_FINANCIERS } from "./seed-data/finance-non-financiers";
import { GESTION_PROJET } from "./seed-data/gestion-projet";
import { INTELLIGENCE_EMOTIONNELLE } from "./seed-data/intelligence-emotionnelle";
import { MANAGEMENT } from "./seed-data/management";
import { MARKETING_DIGITAL } from "./seed-data/marketing-digital";
import { NEGOCIATION } from "./seed-data/negociation";
import { SERVICE_CLIENT } from "./seed-data/service-client";
import { STRESS_BIEN_ETRE } from "./seed-data/stress-bien-etre";
import { TELETRAVAIL } from "./seed-data/teletravail";
import { TEMPS } from "./seed-data/temps";
import type { SeedCourse, SeedQuestion } from "./seed-data/types";

const prisma = new PrismaClient();
const TENANT_SLUG = process.env.SEED_TENANT_SLUG || "demo";

/** Photos libres de droits (Unsplash), une par formation. */
const photo = (id: string): string =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&h=675&q=80`;
const COURSES: Array<{ course: SeedCourse; cover: string }> = [
  { course: COMMUNICATION, cover: photo("1517245386807-bb43f82c33c4") },
  { course: MANAGEMENT, cover: photo("1521737604893-d14cc237f11d") },
  { course: TEMPS, cover: photo("1488190211105-8b0e65b80b4e") },
  { course: GESTION_PROJET, cover: photo("1552664730-d307ca884978") },
  { course: NEGOCIATION, cover: photo("1600880292203-757bb62b4baf") },
  { course: SERVICE_CLIENT, cover: photo("1556740738-b6a63e27c4df") },
  { course: INTELLIGENCE_EMOTIONNELLE, cover: photo("1522202176988-66273c2fd55f") },
  { course: STRESS_BIEN_ETRE, cover: photo("1506126613408-eca07ce68773") },
  { course: DECISION_PROBLEMES, cover: photo("1454165804606-c3d57bc86b40") },
  { course: TELETRAVAIL, cover: photo("1498050108023-c5249f4df085") },
  { course: FINANCE_NON_FINANCIERS, cover: photo("1579621970563-ebec7560ff3e") },
  { course: MARKETING_DIGITAL, cover: photo("1533750349088-cd871a92f312") },
  { course: ENTREPRENEURIAT, cover: photo("1556761175-5973dc0f32e7") },
];

/** Couverture stable par formation (picsum.photos, graine = titre) ; hébergée ensuite sur notre stockage (hostCovers). */
const slug = (title: string): string =>
  title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const seededCover = (title: string): string => `https://picsum.photos/seed/${slug(title)}/1200/675`;

/** Formations de démonstration supplémentaires (prix, objectifs et prérequis renseignés). */
const CATALOGUE: Array<{ course: SeedCourse; cover: string }> = [
  ...TECHNOLOGIE_COURSES,
  ...BUSINESS_FINANCE_COURSES,
  ...LANGUES_COMMUNICATION_COURSES,
  ...CREATIVITE_DESIGN_COURSES,
  ...DEVELOPPEMENT_SANTE_METIERS_COURSES,
  ...FIN_1_COURSES,
  ...FIN_2_COURSES,
  ...FIN_3_COURSES,
  ...FIN_4_COURSES,
  ...MGT_1_COURSES,
  ...MGT_2_COURSES,
  ...MGT_3_COURSES,
  ...MKT_1_COURSES,
  ...MKT_2_COURSES,
  ...MKT_3_COURSES,
  ...MKT_4_COURSES,
].map((course) => ({ course, cover: seededCover(course.title) }));

/** Formateurs de démonstration (sans mot de passe : ils ne se connectent pas) avec bio et photo. */
const INSTRUCTORS: Array<{ firstName: string; lastName: string; bio: string }> = [
  { firstName: "Aminata", lastName: "Koné", bio: "Consultante en transformation numérique, Aminata accompagne depuis 12 ans des équipes dans l'adoption des outils digitaux. Elle forme aussi bien des débutants que des cadres dirigeants." },
  { firstName: "Moussa", lastName: "Diallo", bio: "Ingénieur logiciel puis formateur, Moussa rend la technique accessible : exemples concrets, exercices progressifs et beaucoup de pratique." },
  { firstName: "Fatou", lastName: "Traoré", bio: "Experte-comptable et enseignante, Fatou explique la finance et la gestion avec des cas tirés du terrain des petites entreprises africaines." },
  { firstName: "Ibrahim", lastName: "Camara", bio: "Designer et directeur artistique, Ibrahim enseigne la création visuelle et la narration de marque à partir de projets réels." },
  { firstName: "Nadia", lastName: "Ben Salah", bio: "Coach certifiée et formatrice en communication, Nadia aide les professionnels à gagner en aisance, en clarté et en confiance." },
  { firstName: "Yao", lastName: "Kouassi", bio: "Spécialiste du développement des compétences, Yao conçoit des parcours courts et pratiques pour les équipes et les indépendants." },
];

async function ensureInstructors(tenantId: string): Promise<string[]> {
  const ids: string[] = [];
  for (const [i, person] of INSTRUCTORS.entries()) {
    const email = `${slug(person.firstName)}.${slug(person.lastName)}@formateurs.demo.local`;
    const existing = await prisma.user.findFirst({ where: { tenantId, email }, select: { id: true } });
    if (existing) {
      ids.push(existing.id);
      continue;
    }
    const created = await prisma.user.create({
      data: {
        tenantId,
        type: "COMPANY_USER",
        email,
        firstName: person.firstName,
        lastName: person.lastName,
        bio: person.bio,
        avatarUrl: `https://i.pravatar.cc/300?img=${12 + i * 7}`,
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
      select: { id: true },
    });
    ids.push(created.id);
  }
  console.log(`= formateurs de démonstration : ${ids.length}`);
  return ids;
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function questionData(
  q: SeedQuestion,
  order: number,
): Omit<Prisma.QuestionUncheckedCreateInput, "quizId" | "examId"> {
  const correct = q.options.filter((o) => o.correct).length;
  const kind = q.kind ?? "SINGLE_CHOICE";
  if (correct === 0) throw new Error(`Question sans bonne réponse : ${q.statement}`);
  if (kind !== "MULTIPLE_CHOICE" && correct !== 1)
    throw new Error(`Une seule bonne réponse attendue : ${q.statement}`);
  return {
    type: kind,
    statementHtml: `<p>${escapeHtml(q.statement)}</p>`,
    explanation: q.explanation ?? null,
    points: 1,
    order,
    options: {
      create: q.options.map((o, i) => ({ label: o.label, isCorrect: !!o.correct, order: i })),
    },
  } as never;
}

/** Regroupe les catégories fines en grandes catégories, pour que chaque rangée de l'accueil soit bien fournie. */
const CATEGORY_GROUPS: Record<string, string> = {
  "Soft skills": "Management",
  Collaboration: "Management",
  "Efficacité professionnelle": "Management",
  Productivité: "Management",
  "Gestion de projet": "Management",
  "Bien-être": "Management",
  "Vente et négociation": "Management",
  "Relation client": "Management",
  Entrepreneuriat: "Finance et gestion",
  "Métiers et secteurs": "Finance et gestion",
  "Data et IA": "Technologie",
  "Cloud et sécurité": "Technologie",
  "Développement web": "Technologie",
  Bureautique: "Technologie",
  Design: "Création et design",
  "Photo et vidéo": "Création et design",
  Langues: "Langues et communication",
  "Expression et rédaction": "Langues et communication",
};

async function seedCourse(tenantId: string, course: SeedCourse, cover: string, instructorId?: string): Promise<void> {
  const c: SeedCourse = { ...course, category: CATEGORY_GROUPS[course.category] ?? course.category };
  const exists = await prisma.course.findFirst({
    where: { tenantId, title: c.title },
    select: { id: true },
  });
  if (exists) {
    await prisma.course.updateMany({
      where: { id: exists.id, coverImageUrl: null },
      data: { coverImageUrl: cover },
    });
    // Le seed converge : une catégorie renommée dans les données est répercutée sur les formations déjà créées.
    await prisma.course.updateMany({ where: { id: exists.id, NOT: { category: c.category } }, data: { category: c.category } });
    console.log(`= déjà présente : ${c.title}`);
    return;
  }
  const template = await prisma.certificateTemplate.findFirst({
    where: { tenantId, isDefault: true },
  });

  await prisma.$transaction(async (tx) => {
    const course = await tx.course.create({
      data: {
        tenantId,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        type: "CERTIFYING",
        status: "PUBLISHED",
        progressionMode: "SEQUENTIAL",
        sourceLocale: "fr",
        price: c.price ?? 0,
        compareAtPrice: c.compareAtPrice ?? null,
        currency: "XOF",
        coverImageUrl: cover,
        category: c.category,
        level: c.level,
        learningObjectives: (c.objectives ?? c.modules.slice(0, 6).map((m) => m.title)).map((o) => o.slice(0, 200)),
        requirements: c.requirements ?? ["Aucun prérequis : une connexion internet suffit."],
        ...(instructorId ? { instructors: { create: [{ userId: instructorId }] } } : {}),
        estimatedDurationMinutes: c.minutes,
        publishedAt: new Date(),
        certificateTemplateId: template?.id ?? null,
      },
    });

    for (const [mi, m] of c.modules.entries()) {
      const mod = await tx.module.create({
        data: {
          courseId: course.id,
          title: m.title,
          description: m.description,
          order: mi + 1,
          estimatedDurationMinutes: m.minutes,
        },
      });
      for (const [li, l] of m.lessons.entries()) {
        await tx.lesson.create({
          data: {
            moduleId: mod.id,
            title: l.title,
            order: li + 1,
            contentHtml: l.html,
            resourceType: "TEXT",
            isMandatory: true,
          },
        });
      }
      const quiz = await tx.quiz.create({
        data: {
          moduleId: mod.id,
          passingScorePercent: 60,
          maxAttempts: null,
          shuffleQuestions: true,
          shuffleAnswers: true,
          resultsDisplay: "SCORE_AND_ANSWERS",
        },
      });
      for (const [qi, q] of m.quiz.entries()) {
        await tx.question.create({
          data: { ...questionData(q, qi + 1), quizId: quiz.id } as never,
        });
      }
    }

    const exam = await tx.exam.create({
      data: {
        courseId: course.id,
        passingScorePercent: 60,
        maxAttempts: 3,
        timeLimitMinutes: 30,
        allowReentry: false,
      },
    });
    for (const [qi, q] of c.exam.entries()) {
      await tx.question.create({ data: { ...questionData(q, qi + 1), examId: exam.id } as never });
    }
  });
  console.log(`+ créée : ${c.title}`);
}

async function main(): Promise<void> {
  const tenant = await prisma.tenant.findFirst({
    where: { slug: TENANT_SLUG },
    select: { id: true },
  });
  if (!tenant)
    throw new Error(`Tenant "${TENANT_SLUG}" introuvable : lancer d'abord le seed des comptes.`);

  // Modèle de certificat par défaut (sans lui, aucune attestation ne peut être délivrée).
  let template = await prisma.certificateTemplate.findFirst({
    where: { tenantId: tenant.id, isDefault: true },
  });
  if (!template) {
    template = await prisma.certificateTemplate.create({
      data: { tenantId: tenant.id, name: "Attestation standard", design: {}, isDefault: true },
    });
    console.log("+ modèle de certificat par défaut créé");
  }
  for (const { course, cover } of COURSES) await seedCourse(tenant.id, course, cover);
  const instructorIds = await ensureInstructors(tenant.id);
  for (const [i, { course, cover }] of CATALOGUE.entries())
    await seedCourse(tenant.id, course, cover, instructorIds[i % instructorIds.length]);
  await hostCovers(tenant.id);
}

/**
 * Les couvertures du seed sont d'abord des photos Unsplash : on les héberge ensuite sur notre propre stockage (aucune
 * dépendance à un site tiers à l'affichage). Non bloquant : sans réseau ou sans stockage, l'adresse Unsplash reste en
 * place et le script peut être relancé seul (prisma/migrate-cover-images.ts). SEED_HOST_COVERS=0 désactive l'étape.
 */
async function hostCovers(tenantId: string): Promise<void> {
  if (process.env.SEED_HOST_COVERS === "0") return;
  try {
    const report = await runCoverMigration(prisma, { tenantId, log: console.log });
    if (report.failed.length > 0)
      console.warn(
        `! ${report.failed.length} couverture(s) non hébergée(s) (adresse d'origine conservée).`,
      );
  } catch (error) {
    console.warn(
      "! hébergement des couvertures ignoré :",
      error instanceof Error ? error.message : error,
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
