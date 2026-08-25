import { notFound } from "next/navigation";
import { FileDown, Presentation, Building2 } from "lucide-react";
import { ActionCard } from "@/components/ActionCard";
import { BrandHeader } from "@/components/BrandHeader";
import { getCategoryByBrandAndSlug, isMarcaSlug, MARCA_SLUG_TO_BRAND } from "@/lib/categories";
import { BRAND_INFO } from "@/lib/brands";

export default async function MarcaPage({
  params,
}: {
  params: Promise<{ marca: string }>;
}) {
  const { marca } = await params;
  if (!isMarcaSlug(marca)) notFound();

  const category = await getCategoryByBrandAndSlug(MARCA_SLUG_TO_BRAND[marca], marca);
  if (!category) notFound();

  const brand = BRAND_INFO[marca];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <BrandHeader logo={brand.logo} name={brand.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ActionCard
          href={`/marca/${marca}/apresentacoes`}
          title="Apresentações"
          description="Todas as apresentações disponíveis para download."
          icon={Presentation}
          theme={brand.theme}
        />
        <ActionCard
          href={`/marca/${marca}/modelo`}
          title="Modelo de Apresentação"
          description="Baixar o modelo atual."
          icon={FileDown}
          theme={brand.theme}
        />
        <ActionCard
          href={`/marca/${marca}/institucional`}
          title="Institucional"
          description="Materiais e modelo institucional da marca."
          icon={Building2}
          theme={brand.theme}
        />
      </div>
    </div>
  );
}
