"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { extractDriveId } from "@/lib/driveLink";
import { getFileMetadata } from "@/lib/googleDrive";

export type UpdateCategoryState = {
  error?: string;
  success?: boolean;
};

export async function requireAdmin() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem alterar esta configuração.");
  }
}

export async function updateCategoryAction(
  categoryId: string,
  _prevState: UpdateCategoryState,
  formData: FormData
): Promise<UpdateCategoryState> {
  await requireAdmin();

  const apresentacoesLink = String(formData.get("apresentacoesLink") ?? "");
  const modeloLink = String(formData.get("modeloLink") ?? "");

  const driveApresentacoesFolderId = apresentacoesLink
    ? extractDriveId(apresentacoesLink)
    : null;
  const driveModeloFileId = modeloLink ? extractDriveId(modeloLink) : null;

  if (apresentacoesLink && !driveApresentacoesFolderId) {
    return { error: "Link da pasta de apresentações inválido." };
  }
  if (modeloLink && !driveModeloFileId) {
    return { error: "Link do modelo atual inválido." };
  }

  let driveModeloFileName: string | null = null;
  if (driveModeloFileId) {
    try {
      const metadata = await getFileMetadata(driveModeloFileId);
      driveModeloFileName = metadata.name;
    } catch {
      // Segue sem o nome — provavelmente o arquivo ainda não foi
      // compartilhado com a service account. O admin pode salvar mesmo assim.
    }
  }

  await prisma.category.update({
    where: { id: categoryId },
    data: {
      driveApresentacoesFolderId,
      driveModeloFileId,
      driveModeloFileName,
    },
  });

  revalidatePath("/admin");
  return { success: true };
}
