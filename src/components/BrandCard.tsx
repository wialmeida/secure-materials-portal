import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BrandTheme } from "@/lib/brands";
import { THEME_CLASSES } from "@/lib/theme";

export function BrandCard({
  href,
  name,
  logo,
  theme,
}: {
  href: string;
  name: string;
  logo: string;
  theme: BrandTheme;
}) {
  const t = THEME_CLASSES[theme];

  return (
    <Link
      href={href}
      className={`group relative flex flex-col items-center gap-5 rounded-card border ${t.cardBg} ${t.cardBorder} ${t.cardHoverBorder} p-8 text-center shadow-card transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${t.ring}`}
    >
      <span className="relative h-20 w-full">
        <Image
          src={logo}
          alt={`Logo ${name}`}
          fill
          sizes="160px"
          className="object-contain"
          priority
        />
      </span>
      <span className="flex items-center gap-1.5 font-heading text-base font-semibold text-foreground">
        {name}
        <ArrowRight
          className="h-4 w-4 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
