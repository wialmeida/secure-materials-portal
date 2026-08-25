import { notFound } from "next/navigation";
import { downloadFileResponse } from "@/lib/download";
import { getCategoryByBrandAndSlug } from "@/lib/categories";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ produto: string }> }
) {
  const { produto } = await params;

  const category = await getCategoryByBrandAndSlug("QUATTRUS", produto);
  if (!category?.driveModeloFileId) {
    notFound();
  }

  return downloadFileResponse(category.driveModeloFileId);
}
