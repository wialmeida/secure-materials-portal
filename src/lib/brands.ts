export type BrandTheme = "gold" | "navy" | "teal";

export const BRAND_INFO = {
  qualitin: { name: "Qualitin", logo: "/logos/qualitin.png", theme: "gold" as BrandTheme },
  qplus: { name: "Q+", logo: "/logos/qplus.png", theme: "navy" as BrandTheme },
  quattrus: { name: "Quattrus", logo: "/logos/quattrus.png", theme: "teal" as BrandTheme },
};

export type BrandSlug = keyof typeof BRAND_INFO;

export const BRAND_ENUM_TO_SLUG = {
  QUALITIN: "qualitin",
  QPLUS: "qplus",
  QUATTRUS: "quattrus",
} as const satisfies Record<string, BrandSlug>;
