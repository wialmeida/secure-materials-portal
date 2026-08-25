import { downloadFileResponse } from "@/lib/download";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;
  return downloadFileResponse(fileId);
}
