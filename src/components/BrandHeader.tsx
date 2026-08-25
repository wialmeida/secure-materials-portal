import Image from "next/image";

export function BrandHeader({
  logo,
  name,
  subtitle,
  variant = "light",
}: {
  logo: string;
  name: string;
  subtitle?: string;
  variant?: "light" | "petrol";
}) {
  if (variant === "petrol") {
    return (
      <div className="surface-hero flex items-center gap-5 rounded-lg px-6 py-7 shadow-glow">
        <span className="relative h-16 w-16 shrink-0 drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)]">
          <Image src={logo} alt={`Logo ${name}`} fill sizes="64px" className="object-contain" />
        </span>
        <div className="flex flex-col">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">{name}</h1>
          {subtitle && <p className="text-sm text-white/70">{subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <span className="relative h-14 w-14 shrink-0">
        <Image src={logo} alt={`Logo ${name}`} fill sizes="56px" className="object-contain" />
      </span>
      <div className="flex flex-col">
        <h1 className="font-heading text-2xl font-semibold text-foreground">{name}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}
