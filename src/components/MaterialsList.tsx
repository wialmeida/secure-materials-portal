import { Download, File, FileText, FolderOpen, Presentation } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DriveFile } from "@/lib/googleDrive";

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("pt-BR");
}

function formatSize(value: string | null) {
  if (!value) return null;
  const bytes = Number(value);
  if (Number.isNaN(bytes)) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function iconForMimeType(mimeType: string): LucideIcon {
  if (mimeType.includes("presentation")) return Presentation;
  if (mimeType.includes("pdf")) return FileText;
  return File;
}

export function MaterialsList({ files }: { files: DriveFile[] }) {
  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border bg-surface py-12 text-center">
        <FolderOpen className="h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Nenhum material encontrado nesta pasta ainda.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border rounded-card border border-border bg-surface shadow-card">
      {files.map((file) => {
        const details = [formatDate(file.modifiedTime), formatSize(file.size)]
          .filter(Boolean)
          .join(" · ");
        const Icon = iconForMimeType(file.mimeType);

        return (
          <li
            key={file.id}
            className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-foreground">
                {file.name}
              </span>
              {details && (
                <span className="font-mono text-xs text-muted-foreground">{details}</span>
              )}
            </div>
            <a
              href={`/api/drive/${file.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface hover:border-foreground/20"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Baixar
            </a>
          </li>
        );
      })}
    </ul>
  );
}
