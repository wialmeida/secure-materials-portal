import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";
import { BackLink } from "@/components/BackLink";
import { MaterialsList } from "@/components/MaterialsList";
import { getCategoryByBrandAndSlug, isMarcaSlug, MARCA_SLUG_TO_BRAND } from "@/lib/categories";
import { listFilesInFolderSafe } from "@/lib/googleDrive";
import { BRAND_INFO } from "@/lib/brands";
import { CTA_CLASSES } from "@/lib/theme";

export default async function MarcaCategoriaPage({
  params,
}: {
  params: Promise<{ marca: string; categoria: string }>;
}) {
  const { marca, categoria } = await params;
  if (!isMarcaSlug(marca)) notFound();

  const category = await getCategoryByBrandAndSlug(MARCA_SLUG_TO_BRAND[marca], categoria);
  if (!category) notFound();

  const { files, error } = category.driveApresentacoesFolderId
    ? await listFilesInFolderSafe(category.driveApresentacoesFolderId)
    : { files: [], error: null };

  const brand = BRAND_INFO[marca];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <BackLink href={`/marca/${marca}`} label={brand.name} />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface px-6 py-7 shadow-card">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          {category.name}
        </h1>
        {category.driveModeloFileId && (
          <a
            href={`/marca/${marca}/${categoria}/modelo`}
            className={`${CTA_CLASSES} px-4 py-2.5 text-sm`}
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Baixar Modelo Atual
          </a>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Materiais
        </h2>
        {!category.driveApresentacoesFolderId ? (
          <p className="text-sm text-muted-foreground">
            A pasta do Drive ainda não foi configurada para esta categoria.
            Peça a um administrador para configurá-la em <code>/admin</code>.
          </p>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <MaterialsList files={files} />
        )}
      </div>
    </div>
  );
}
