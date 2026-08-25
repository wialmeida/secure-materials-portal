import { LayoutGrid } from "lucide-react";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  topSlot,
  children,
}: {
  title: string;
  topSlot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-6 px-6 py-16">
      {topSlot ?? (
        <span className="surface-hero flex h-12 w-12 items-center justify-center rounded-xl text-brand-cyan shadow-glow">
          <LayoutGrid className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="w-full rounded-card border border-border bg-surface p-8 shadow-card">
        <h1 className="mb-6 text-center font-heading text-xl font-semibold text-foreground">
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
}
