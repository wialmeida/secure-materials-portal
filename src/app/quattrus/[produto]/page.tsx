import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";
import { BackLink } from "@/components/BackLink";
import { MaterialsList } from "@/components/MaterialsList";
import { getCategoryByBrandAndSlug } from "@/lib/categories";
import { listFilesInFolderSafe } from "@/lib/googleDrive";
import { CTA_CLASSES } from "@/lib/theme";

export default async function QuattrusProdutoPage({
  params,
}: {
  params: Promise<{ produto: string }>;
}) {
  const { produto } = await params;

  const category = await getCategoryByBrandAndSlug("QUATTRUS", produto);
  if (!category) notFound();

  const { files, error } = category.driveApresentacoesFolderId
    ? await listFilesInFolderSafe(category.driveApresentacoesFolderId)
    : { files: [], error: null };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <BackLink href="/quattrus" label="Quattrus" />

      <div className="surface-hero flex flex-wrap items-center justify-between gap-4 rounded-lg px-6 py-7 shadow-glow">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-white">
          {category.name}
        </h1>
        {category.driveModeloFileId && (
          <a href={`/quattrus/${produto}/modelo`} className={`${CTA_CLASSES} px-4 py-2.5 text-sm`}>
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
            A pasta do Drive ainda não foi configurada para este produto. Peça
            a um administrador para configurá-la em <code>/admin</code>.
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
