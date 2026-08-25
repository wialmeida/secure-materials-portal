import { notFound } from "next/navigation";
import { downloadFileResponse } from "@/lib/download";
import { getCategoryByBrandAndSlug, isMarcaSlug, MARCA_SLUG_TO_BRAND } from "@/lib/categories";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ marca: string; categoria: string }> }
) {
  const { marca, categoria } = await params;
  if (!isMarcaSlug(marca)) notFound();

  const category = await getCategoryByBrandAndSlug(MARCA_SLUG_TO_BRAND[marca], categoria);
  if (!category?.driveModeloFileId) notFound();

  return downloadFileResponse(category.driveModeloFileId);
}
