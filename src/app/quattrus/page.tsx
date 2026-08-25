import { Package } from "lucide-react";
import { ActionCard } from "@/components/ActionCard";
import { BrandHeader } from "@/components/BrandHeader";
import { getCategoriesForBrand } from "@/lib/categories";
import { BRAND_INFO } from "@/lib/brands";

export default async function QuattrusPage() {
  const products = await getCategoriesForBrand("QUATTRUS");
  const brand = BRAND_INFO.quattrus;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <BrandHeader
        logo={brand.logo}
        name={brand.name}
        subtitle="Escolha o produto."
        variant="petrol"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((product) => (
          <ActionCard
            key={product.id}
            href={`/quattrus/${product.slug}`}
            title={product.name}
            icon={Package}
            theme={brand.theme}
          />
        ))}
      </div>
    </div>
  );
}
