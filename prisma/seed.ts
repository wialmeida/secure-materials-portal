import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categories: {
  brand: "QUALITIN" | "QUATTRUS" | "QPLUS";
  slug: string;
  name: string;
}[] = [
  { brand: "QUALITIN", slug: "qualitin", name: "Qualitin" },
  { brand: "QUALITIN", slug: "institucional", name: "Institucional" },
  { brand: "QPLUS", slug: "qplus", name: "Q+" },
  { brand: "QPLUS", slug: "institucional", name: "Institucional" },
  { brand: "QUATTRUS", slug: "institucional", name: "Institucional" },
  { brand: "QUATTRUS", slug: "gestiona", name: "Gestiona" },
  { brand: "QUATTRUS", slug: "conexa", name: "Conexa" },
  { brand: "QUATTRUS", slug: "rppa", name: "RPPA" },
  { brand: "QUATTRUS", slug: "paa", name: "PAA" },
  { brand: "QUATTRUS", slug: "bonus", name: "Bônus" },
  { brand: "QUATTRUS", slug: "opera", name: "OPERA" },
  { brand: "QUATTRUS", slug: "quattricia", name: "Quattricia" },
  { brand: "QUATTRUS", slug: "predicao", name: "Predição" },
  { brand: "QUATTRUS", slug: "quattrus-academy", name: "Quattrus Academy" },
  { brand: "QUATTRUS", slug: "studio-stratega", name: "Studio Stratega" },
];

async function revertLegacyMarcaCategoryRename(
  brand: "QUALITIN" | "QPLUS",
  originalSlug: string,
  originalName: string
) {
  // Uma versão anterior deste seed renomeava a categoria original da marca
  // (slug "qualitin"/"qplus") para "institucional", assumindo que Qualitin/Q+
  // teriam uma grade de categorias como o Quattrus. Decisão revertida: a
  // marca mantém Apresentações/Modelo como antes E ganha uma categoria
  // "Institucional" própria, separada. Se aquela renomeação antiga já rodou
  // em produção (existe "institucional" mas não existe mais o slug
  // original), desfaz aqui — devolve slug/nome originais preservando o `id`
  // e a pasta/arquivo do Drive já configurados. Sem efeito em bancos que
  // nunca tiveram a renomeação antiga (o slug original já existe).
  const original = await prisma.category.findUnique({
    where: { brand_slug: { brand, slug: originalSlug } },
  });
  if (original) return;

  await prisma.category.updateMany({
    where: { brand, slug: "institucional" },
    data: { slug: originalSlug, name: originalName },
  });
}

async function main() {
  await revertLegacyMarcaCategoryRename("QUALITIN", "qualitin", "Qualitin");
  await revertLegacyMarcaCategoryRename("QPLUS", "qplus", "Q+");

  for (const category of categories) {
    await prisma.category.upsert({
      where: { brand_slug: { brand: category.brand, slug: category.slug } },
      update: {},
      create: category,
    });
  }
  console.log(`Seed concluído: ${categories.length} categorias garantidas.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
