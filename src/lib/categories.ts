import { prisma } from "@/lib/prisma";
import type { Brand } from "../generated/prisma/enums";

export const MARCA_SLUGS = ["qualitin", "qplus"] as const;
export type MarcaSlug = (typeof MARCA_SLUGS)[number];

export const MARCA_SLUG_TO_BRAND: Record<MarcaSlug, Brand> = {
  qualitin: "QUALITIN",
  qplus: "QPLUS",
};

export function isMarcaSlug(value: string): value is MarcaSlug {
  return (MARCA_SLUGS as readonly string[]).includes(value);
}

export function getCategoryByBrandAndSlug(brand: Brand, slug: string) {
  return prisma.category.findUnique({ where: { brand_slug: { brand, slug } } });
}

export function getCategoriesForBrand(brand: Brand) {
  return prisma.category.findMany({
    where: { brand },
    orderBy: { name: "asc" },
  });
}

export function getAllCategories() {
  return prisma.category.findMany({ orderBy: [{ brand: "asc" }, { name: "asc" }] });
}
