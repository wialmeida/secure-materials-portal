import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { BrandTheme } from "@/lib/brands";
import { THEME_CLASSES } from "@/lib/theme";

export function ActionCard({
  href,
  title,
  description,
  icon: Icon,
  theme,
}: {
  href: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  theme: BrandTheme;
}) {
  const t = THEME_CLASSES[theme];

  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 rounded-card border ${t.cardBorder} ${t.cardHoverBorder} bg-surface p-5 shadow-card transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${t.ring}`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${t.iconBg}`}
      >
        <Icon className={`h-5 w-5 ${t.iconColor}`} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-heading text-sm font-semibold text-foreground">
          {title}
        </span>
        {description && (
          <span className="text-sm text-muted-foreground">{description}</span>
        )}
      </span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
