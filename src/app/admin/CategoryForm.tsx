"use client";

import { useActionState } from "react";
import { FileDown, FolderOpen, Loader2 } from "lucide-react";
import { Alert } from "@/components/Alert";
import { TextField } from "@/components/TextField";
import type { BrandTheme } from "@/lib/brands";
import { CTA_CLASSES, THEME_CLASSES } from "@/lib/theme";
import { updateCategoryAction, type UpdateCategoryState } from "./actions";

const initialState: UpdateCategoryState = {};

export function CategoryForm({
  categoryId,
  categoryName,
  theme,
  driveApresentacoesFolderId,
  driveModeloFileId,
  driveModeloFileName,
}: {
  categoryId: string;
  categoryName: string;
  theme: BrandTheme;
  driveApresentacoesFolderId: string | null;
  driveModeloFileId: string | null;
  driveModeloFileName: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateCategoryAction.bind(null, categoryId),
    initialState
  );
  const t = THEME_CLASSES[theme];

  return (
    <form
      action={formAction}
      className={`flex flex-col gap-3 rounded-card border border-l-4 ${t.cardBorder} ${t.borderLeftAccent} bg-surface p-4 shadow-card`}
    >
      <h3 className="font-heading text-sm font-semibold text-foreground">
        {categoryName}
      </h3>

      <TextField
        id={`apresentacoesLink-${categoryId}`}
        name="apresentacoesLink"
        type="text"
        label="Link da pasta de Apresentações"
        icon={FolderOpen}
        placeholder="https://drive.google.com/drive/folders/..."
        defaultValue={driveApresentacoesFolderId ?? ""}
      />

      <div className="flex flex-col gap-1">
        <TextField
          id={`modeloLink-${categoryId}`}
          name="modeloLink"
          type="text"
          label="Link do arquivo Modelo Atual"
          icon={FileDown}
          placeholder="https://drive.google.com/file/d/..."
          defaultValue={driveModeloFileId ?? ""}
        />
        {driveModeloFileName && (
          <span className="text-xs text-muted-foreground">
            Arquivo atual: <span className="font-mono">{driveModeloFileName}</span>
          </span>
        )}
      </div>

      {state.error && <Alert variant="error">{state.error}</Alert>}
      {state.success && <Alert variant="success">Configuração salva.</Alert>}

      <button type="submit" disabled={isPending} className={`${CTA_CLASSES} w-fit px-3.5 py-2 text-xs`}>
        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        {isPending ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
