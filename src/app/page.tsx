import { BrandCard } from "@/components/BrandCard";
import { BRAND_INFO } from "@/lib/brands";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-16">
      <div className="surface-hero flex flex-col items-center gap-2 rounded-lg px-6 py-12 text-center shadow-glow">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-white">
          Escolha uma marca
        </h1>
        <p className="text-sm text-white/70">
          Materiais e modelos de apresentação da Qualitin, Quattrus e Q+.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <BrandCard href="/marca/qualitin" {...BRAND_INFO.qualitin} />
        <BrandCard href="/quattrus" {...BRAND_INFO.quattrus} />
        <BrandCard href="/marca/qplus" {...BRAND_INFO.qplus} />
      </div>
    </div>
  );
}
