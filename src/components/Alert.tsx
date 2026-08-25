import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    classes: "bg-success-soft text-success",
  },
  error: {
    icon: AlertCircle,
    classes: "bg-destructive-soft text-destructive",
  },
  info: {
    icon: Info,
    classes: "bg-info-soft text-info",
  },
} as const;

export function Alert({
  variant,
  children,
}: {
  variant: keyof typeof VARIANTS;
  children: ReactNode;
}) {
  const { icon: Icon, classes } = VARIANTS[variant];

  return (
    <div
      role={variant === "error" ? "alert" : variant === "success" ? "status" : undefined}
      className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${classes}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
