import type { BrandTheme } from "@/lib/brands";

export const THEME_CLASSES: Record<
  BrandTheme,
  {
    cardBg: string;
    cardBorder: string;
    cardHoverBorder: string;
    borderLeftAccent: string;
    ring: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  gold: {
    cardBg: "bg-surface",
    cardBorder: "border-border",
    cardHoverBorder: "hover:border-brand-gold/40",
    borderLeftAccent: "border-l-brand-gold",
    ring: "focus-visible:ring-brand-cyan",
    iconBg: "bg-brand-gold-soft",
    iconColor: "text-brand-gold",
  },
  navy: {
    cardBg: "bg-surface",
    cardBorder: "border-border",
    cardHoverBorder: "hover:border-brand-navy/40",
    borderLeftAccent: "border-l-brand-navy",
    ring: "focus-visible:ring-brand-cyan",
    iconBg: "bg-brand-navy-soft",
    iconColor: "text-brand-navy",
  },
  teal: {
    cardBg: "bg-brand-teal-soft/40",
    cardBorder: "border-border",
    cardHoverBorder: "hover:border-brand-teal/40",
    borderLeftAccent: "border-l-brand-teal",
    ring: "focus-visible:ring-brand-cyan",
    iconBg: "bg-brand-teal-soft",
    iconColor: "text-brand-teal",
  },
};

export const CTA_CLASSES =
  "btn-cta inline-flex items-center justify-center gap-2 rounded-lg font-heading font-semibold disabled:opacity-50 disabled:pointer-events-none";
