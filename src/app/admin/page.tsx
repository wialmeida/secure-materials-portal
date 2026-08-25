import { redirect } from "next/navigation";
import Image from "next/image";
import { auth } from "@/auth";
import { getAllCategories } from "@/lib/categories";
import { BRAND_ENUM_TO_SLUG, BRAND_INFO } from "@/lib/brands";
import { Alert } from "@/components/Alert";
import { CategoryForm } from "./CategoryForm";

export default async function AdminPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") {
    redirect("/");
  }

  const categories = await getAllCategories();
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;

  const groups = (Object.keys(BRAND_ENUM_TO_SLUG) as (keyof typeof BRAND_ENUM_TO_SLUG)[]).map(
    (brandEnum) => ({
      brandEnum,
      info: BRAND_INFO[BRAND_ENUM_TO_SLUG[brandEnum]],
      categories: categories.filter((c) => c.brand === brandEnum),
    })
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Administração
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure, para cada marca/produto, a pasta do Drive com as
          apresentações e o arquivo do modelo atual.
        </p>
        {serviceAccountEmail && (
          <Alert variant="info">
            Compartilhe as pastas/arquivos do Drive como <strong>Leitor</strong> com:{" "}
            <code className="font-mono">{serviceAccountEmail}</code>
          </Alert>
        )}
      </div>

      {groups.map((group) => (
        <section key={group.brandEnum} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <span className="relative h-7 w-7 shrink-0">
              <Image
                src={group.info.logo}
                alt=""
                fill
                sizes="28px"
                className="object-contain"
              />
            </span>
            <h2 className="font-heading text-base font-semibold text-foreground">
              {group.info.name}
            </h2>
            <span className="text-xs text-muted-foreground">
              {group.categories.length} categoria(s)
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {group.categories.map((category) => (
              <CategoryForm
                key={category.id}
                categoryId={category.id}
                categoryName={category.name}
                theme={group.info.theme}
                driveApresentacoesFolderId={category.driveApresentacoesFolderId}
                driveModeloFileId={category.driveModeloFileId}
                driveModeloFileName={category.driveModeloFileName}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
