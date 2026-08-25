import { notFound } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { MaterialsList } from "@/components/MaterialsList";
import { getCategoryByBrandAndSlug, isMarcaSlug, MARCA_SLUG_TO_BRAND } from "@/lib/categories";
import { listFilesInFolderSafe } from "@/lib/googleDrive";
import { BRAND_INFO } from "@/lib/brands";

export default async function ApresentacoesPage({
  params,
}: {
  params: Promise<{ marca: string }>;
}) {
  const { marca } = await params;
  if (!isMarcaSlug(marca)) notFound();

  const category = await getCategoryByBrandAndSlug(MARCA_SLUG_TO_BRAND[marca], marca);
  if (!category) notFound();

  const { files, error } = category.driveApresentacoesFolderId
    ? await listFilesInFolderSafe(category.driveApresentacoesFolderId)
    : { files: [], error: null };

  const brand = BRAND_INFO[marca];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-16">
      <BackLink href={`/marca/${marca}`} label={brand.name} />
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Apresentações — {category.name}
      </h1>
      {!category.driveApresentacoesFolderId ? (
        <p className="text-sm text-muted-foreground">
          A pasta do Drive ainda não foi configurada para esta marca. Peça a
          um administrador para configurá-la em <code>/admin</code>.
        </p>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        <MaterialsList files={files} />
      )}
    </div>
  );
}
