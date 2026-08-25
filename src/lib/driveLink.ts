const DRIVE_URL_PATTERNS = [
  /\/folders\/([a-zA-Z0-9_-]+)/,
  /\/file\/d\/([a-zA-Z0-9_-]+)/,
  /[?&]id=([a-zA-Z0-9_-]+)/,
];

/**
 * Aceita um link do Google Drive (pasta ou arquivo) ou já o ID puro,
 * e retorna apenas o ID. Usado no formulário de admin para não obrigar
 * quem configura a copiar o ID manualmente da URL.
 */
export function extractDriveId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  for (const pattern of DRIVE_URL_PATTERNS) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  // Sem barras/espaços, assume que já é o ID puro.
  if (/^[a-zA-Z0-9_-]+$/.test(value)) return value;

  return null;
}
