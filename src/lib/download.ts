import { Readable } from "node:stream";
import { streamFile } from "@/lib/googleDrive";

export async function downloadFileResponse(fileId: string): Promise<Response> {
  try {
    const { stream, fileName, mimeType } = await streamFile(fileId);
    const webStream = Readable.toWeb(
      stream as Readable
    ) as ReadableStream<Uint8Array>;

    return new Response(webStream, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(
          fileName
        )}`,
      },
    });
  } catch {
    return new Response(
      "Não foi possível baixar o arquivo do Google Drive. Verifique se ele foi compartilhado com a service account e se as credenciais estão configuradas.",
      { status: 502 }
    );
  }
}
