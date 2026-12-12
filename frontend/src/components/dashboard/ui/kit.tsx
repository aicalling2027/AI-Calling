"use client";

/**
 * Small shared primitives for the dashboard module screens. They follow the
 * light-surface rule: white panels, mist tints and hairlines, never saturated
 * blocks of colour.
 */

import * as React from "react";
import { Check, Loader2, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ header */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {description}
        </p>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- toolbar */

export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative min-w-0 flex-1 sm:max-w-xs", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/70"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="neumorphic-input h-9 w-full rounded-full pl-9 pr-3.5 text-sm text-ink outline-none placeholder:text-ink-soft/60"
      />
    </div>
  );
}

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-1 rounded-full border border-white/75 bg-white/45 p-0.5 backdrop-blur-md"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all duration-200",
              active
                ? "bg-[#185ADB] text-white shadow-[0_2px_10px_rgba(24,90,219,0.35)]"
                : "text-ink-soft hover:bg-white/60 hover:text-ink",
            )}
          >
            {option.label}
            {typeof option.count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px]",
                  active ? "bg-white/25 text-white" : "bg-white/70 text-ink-soft",
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------- forms */

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-ink"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-soft/80">{hint}</p>
      ) : null}
    </div>
  );
}

const controlClass =
  "neumorphic-input w-full px-3.5 text-sm text-ink outline-none placeholder:text-ink-soft/60 disabled:cursor-not-allowed disabled:opacity-60";

export function TextInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(controlClass, "h-10 rounded-full", className)} />;
}

export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(controlClass, "min-h-24 rounded-2xl py-2.5 leading-relaxed", className)}
    />
  );
}

export function SelectInput({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn(controlClass, "h-10 rounded-full pr-8", className)}>
      {children}
    </select>
  );
}

/* -------------------------------------------------------------- save button */

export function SaveButton({
  label = "Save changes",
  onSave,
  className,
  size = "default",
}: {
  label?: string;
  onSave?: () => void;
  className?: string;
  size?: "sm" | "default";
}) {
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleClick = () => {
    if (state === "saving") return;
    setState("saving");
    timer.current = setTimeout(() => {
      onSave?.();
      setState("saved");
      timer.current = setTimeout(() => setState("idle"), 1600);
    }, 700);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-live="polite"
      className={cn(
        "btn-fill inline-flex items-center justify-center gap-1.5 rounded-full border border-white/35 bg-gradient-to-b from-[#3B7BF8] via-[#185ADB] to-[#1142A8] font-medium text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.65),inset_0_-3px_0_rgba(9,28,74,0.42),0_8px_18px_-4px_rgba(24,90,219,0.5)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#185ADB]/30 disabled:opacity-60",
        size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm",
        className,
      )}
      disabled={state === "saving"}
    >
      {state === "saving" ? <Loader2 aria-hidden className="size-3.5 animate-spin" /> : null}
      {state === "saved" ? <Check aria-hidden className="size-3.5" /> : null}
      {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : label}
    </button>
  );
}

/* ------------------------------------------------------------------- modal */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/20 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="neumorphic-card max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-[24px] p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-ink">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-cobalt transition-colors hover:bg-cobalt-tint hover:text-cobalt-deep"
          >
            <span aria-hidden className="text-lg leading-none">×</span>
          </button>
        </div>
        <div className="mt-4 space-y-3">{children}</div>
        {footer ? (
          <div className="mt-5 flex items-center justify-end gap-2">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ states */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass-dashboard-card flex flex-col items-center justify-center rounded-[20px] border border-dashed border-white/80 px-6 py-12 text-center">
      <span className="grid size-10 place-items-center rounded-lg bg-mist text-ink-soft">
        {icon}
      </span>
      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-soft">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  badge,
}: {
  label: string;
  value: string;
  hint?: string;
  badge?: React.ReactNode;
}) {
  return (
    <div className="glass-dashboard-card rounded-[20px] border border-white/75 p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
          {label}
        </p>
        {badge}
      </div>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function StatusBadge({
  children,
  variant = "secondary",
}: {
  children: React.ReactNode;
  variant?: React.ComponentProps<typeof Badge>["variant"];
}) {
  return <Badge variant={variant}>{children}</Badge>;
}

/* ----------------------------------------------------------------- helpers */

export const inr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export const pct = (part: number, whole: number) =>
  whole <= 0 ? "0%" : `${Math.round((part / whole) * 100)}%`;
