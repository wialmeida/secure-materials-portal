import { google } from "googleapis";
import type { drive_v3 } from "googleapis";

const GOOGLE_APPS_EXPORT_MIME_TYPES: Record<string, string> = {
  "application/vnd.google-apps.presentation":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.google-apps.document":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.google-apps.spreadsheet":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/**
 * Reconstrói uma chave PEM válida a partir de qualquer formato em que ela
 * possa chegar pela variável de ambiente (quebras de linha reais, `\n`
 * literal, sem quebra nenhuma, aspas sobrando, espaços). Painéis como o
 * Coolify frequentemente perdem/corrompem as quebras de linha originais ao
 * salvar um valor multi-linha — isso passa despercebido no decoder de
 * chaves do Windows/dev (tolerante), mas quebra em produção. Reconstruir do
 * zero elimina essa classe inteira de problema, não importa como a quebra
 * de linha se perdeu.
 *
 * Também aceita a chave inteira em **base64** (o texto PEM completo
 * codificado em base64, sem quebras/aspas/caracteres especiais) — forma
 * recomendada de configurar `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` em painéis
 * como o Coolify, já que base64 é imune a mangling de quebra de linha,
 * aspas ou truncamento por limite de tamanho de campo.
 */
function normalizePemKey(rawKey: string): string | null {
  let value = rawKey.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  if (!value.includes("BEGIN") && /^[A-Za-z0-9+/=\s]+$/.test(value)) {
    try {
      const decoded = Buffer.from(value, "base64").toString("utf-8");
      if (decoded.includes("BEGIN")) value = decoded;
    } catch {
      // não era base64 válido — segue com o valor original, a extração do
      // PEM abaixo vai falhar e devolver null com uma mensagem clara.
    }
  }

  const match = value.match(
    /-----BEGIN (RSA )?PRIVATE KEY-----([\s\S]*?)-----END (RSA )?PRIVATE KEY-----/
  );
  if (!match) return null;

  const label = `${match[1] ?? ""}PRIVATE KEY`;
  const base64Body = match[2].replace(/\\n/g, "").replace(/\s+/g, "");
  if (!base64Body) return null;

  const lines = base64Body.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

function getDriveClient(): drive_v3.Drive {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!email || !rawPrivateKey) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_EMAIL/GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY não configurados."
    );
  }

  const privateKey = normalizePemKey(rawPrivateKey);
  if (!privateKey) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY não parece uma chave PEM válida (falta 'BEGIN/END PRIVATE KEY' ou o conteúdo entre eles está vazio)."
    );
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });

  return google.drive({ version: "v3", auth });
}

export type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string | null;
  size: string | null;
};

export async function listFilesInFolder(
  folderId: string
): Promise<DriveFile[]> {
  const drive = getDriveClient();

  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType, modifiedTime, size)",
    orderBy: "modifiedTime desc",
    pageSize: 100,
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  return (res.data.files ?? []).map((file) => ({
    id: file.id!,
    name: file.name ?? "Sem nome",
    mimeType: file.mimeType ?? "application/octet-stream",
    modifiedTime: file.modifiedTime ?? null,
    size: file.size ?? null,
  }));
}

export async function listFilesInFolderSafe(
  folderId: string
): Promise<{ files: DriveFile[]; error: string | null }> {
  try {
    return { files: await listFilesInFolder(folderId), error: null };
  } catch (err) {
    console.error(`[googleDrive] Falha ao listar arquivos da pasta ${folderId}:`, err);
    return {
      files: [],
      error:
        "Não foi possível carregar os materiais do Google Drive. Verifique se a pasta foi compartilhada com a service account e se as credenciais estão configuradas.",
    };
  }
}

export async function getFileMetadata(fileId: string): Promise<DriveFile> {
  const drive = getDriveClient();

  const res = await drive.files.get({
    fileId,
    fields: "id, name, mimeType, modifiedTime, size",
    supportsAllDrives: true,
  });

  return {
    id: res.data.id!,
    name: res.data.name ?? "Sem nome",
    mimeType: res.data.mimeType ?? "application/octet-stream",
    modifiedTime: res.data.modifiedTime ?? null,
    size: res.data.size ?? null,
  };
}

export async function streamFile(fileId: string) {
  const drive = getDriveClient();
  const metadata = await getFileMetadata(fileId);

  const exportMimeType = GOOGLE_APPS_EXPORT_MIME_TYPES[metadata.mimeType];

  const res = exportMimeType
    ? await drive.files.export(
        { fileId, mimeType: exportMimeType },
        { responseType: "stream" }
      )
    : await drive.files.get(
        { fileId, alt: "media", supportsAllDrives: true },
        { responseType: "stream" }
      );

  return {
    stream: res.data as unknown as NodeJS.ReadableStream,
    fileName: metadata.name,
    mimeType: exportMimeType ?? metadata.mimeType,
  };
}
