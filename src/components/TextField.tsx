import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: LucideIcon;
};

export function TextField({ label, icon: Icon, id, ...inputProps }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={id}
          className="w-full rounded-lg border border-border-strong bg-surface py-2.5 pl-10 pr-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground/60 focus:border-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan/30"
          {...inputProps}
        />
      </div>
    </div>
  );
}
