/* ============================================================================
 * TETHER UI — Shared components for the security console
 * ============================================================================ */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconCheck, IconX } from "./icons";

/* -------------------------------- StatusPill ------------------------------ */

export type StatusTone = "confirmed" | "warning" | "unavailable" | "stale" | "unknown" | "critical" | "ok";

const TONE_STYLES: Record<StatusTone, string> = {
  confirmed: "border-phos/60 bg-phos/10 text-phos",
  ok: "border-phos/60 bg-phos/10 text-phos",
  warning: "border-glowamber/60 bg-glowamber/10 text-glowamber",
  unavailable: "border-line bg-ink-800 text-moss/60",
  stale: "border-ember/40 bg-ember/5 text-ember/80",
  unknown: "border-line bg-ink-800 text-moss",
  critical: "border-ember bg-ember/15 text-ember",
};

const TONE_DOT: Record<StatusTone, string> = {
  confirmed: "bg-phos",
  ok: "bg-phos",
  warning: "bg-glowamber",
  unavailable: "bg-moss/40",
  stale: "bg-ember animate-ledblink",
  unknown: "bg-moss/40",
  critical: "bg-ember animate-ledblink",
};

export function StatusPill({
  tone,
  label,
  size = "sm",
}: {
  tone: StatusTone;
  label: string;
  size?: "xs" | "sm" | "md";
}) {
  const sizeClass = size === "xs" ? "px-1.5 py-0.5 text-[9px]" : size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]";
  return (
    <span className={`inline-flex items-center gap-1.5 border font-mono uppercase tracking-[0.15em] ${sizeClass} ${TONE_STYLES[tone]}`}>
      <span className={`h-1.5 w-1.5 shrink-0 ${TONE_DOT[tone]}`} />
      {label}
    </span>
  );
}

/* ------------------------------- ConfirmDialog ---------------------------- */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "warning",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "warning" | "critical" | "info";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const toneBorder = tone === "critical" ? "border-ember" : tone === "warning" ? "border-glowamber" : "border-signal";
  const toneBtn = tone === "critical" ? "border-ember bg-ember text-ink-950" : tone === "warning" ? "border-glowamber bg-glowamber text-ink-950" : "border-signal bg-signal text-ink-950";

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-ink-950/80 p-4 backdrop-blur-sm" onClick={onCancel}>
      <div className={`animate-pop w-full max-w-md border-2 ${toneBorder} bg-ink-900 p-5 shadow-[6px_6px_0_0_rgba(10,18,14,0.9)]`} onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-moss">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="hard-btn border border-line bg-ink-800 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-moss hover:text-fog">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} className={`hard-btn border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest ${toneBtn}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Card ----------------------------------- */

export function Card({
  title,
  subtitle,
  status,
  children,
  className = "",
  headerRight,
}: {
  title: string;
  subtitle?: string;
  status?: { tone: StatusTone; label: string };
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
}) {
  return (
    <div className={`corner-ticks border border-line bg-ink-850/80 p-4 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-signal">{title}</p>
          {subtitle && <p className="mt-0.5 text-xs text-moss">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {headerRight}
          {status && <StatusPill tone={status.tone} label={status.label} />}
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

/* --------------------------------- Metric --------------------------------- */

export function Metric({
  label,
  value,
  unit,
  tone = "confirmed",
  hint,
}: {
  label: string;
  value: string | number;
  unit?: string;
  tone?: StatusTone;
  hint?: string;
}) {
  const toneColor = tone === "confirmed" || tone === "ok" ? "text-phos" : tone === "warning" ? "text-glowamber" : tone === "critical" ? "text-ember" : "text-moss";
  return (
    <div className="border border-line bg-ink-900/70 p-3">
      <p className="mono-label text-moss/70">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${toneColor}`}>
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-moss">{unit}</span>}
      </p>
      {hint && <p className="mt-1 font-mono text-[10px] text-moss/60">{hint}</p>}
    </div>
  );
}

/* --------------------------------- Timeline ------------------------------- */

export interface TimelineItem {
  ts: number;
  label: string;
  detail?: string;
  tone?: StatusTone;
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) {
    return <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">no events</p>;
  }
  return (
    <ol className="relative space-y-0 border-l border-line pl-4">
      {items.map((item, i) => (
        <li key={item.ts + i} className="relative py-2">
          <span className={`absolute -left-[21px] top-3 h-2.5 w-2.5 border border-ink-900 ${
            item.tone === "critical" ? "bg-ember" : item.tone === "warning" ? "bg-glowamber" : item.tone === "confirmed" || item.tone === "ok" ? "bg-phos" : "bg-moss/40"
          }`} />
          <p className="font-mono text-[10px] text-moss/60">{new Date(item.ts).toLocaleString()}</p>
          <p className="text-sm text-fog">{item.label}</p>
          {item.detail && <p className="mt-0.5 text-xs text-moss">{item.detail}</p>}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------- CheckboxRow ------------------------------ */

export function CheckboxRow({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 border border-line bg-ink-900/50 p-3 transition-colors hover:bg-ink-800/50 ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
          checked ? "border-phos bg-phos/20 text-phos" : "border-line bg-ink-800 text-transparent"
        }`}
      >
        {checked && <IconCheck size={12} />}
      </button>
      <div>
        <p className="text-sm font-medium text-fog">{label}</p>
        {description && <p className="mt-0.5 text-xs text-moss">{description}</p>}
      </div>
    </label>
  );
}

/* ------------------------------- EmptyState ------------------------------- */

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      {icon && <div className="mb-3 text-moss/40">{icon}</div>}
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-moss/60">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-xs text-moss/50">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/* ------------------------------- SectionHeader ---------------------------- */

export function SectionHeader({
  number,
  title,
  subtitle,
  right,
}: {
  number: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mono-label text-signal">{number}</p>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 max-w-lg text-sm text-moss">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* --------------------------------- TabBar --------------------------------- */

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: T; label: string; count?: number }>;
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5" role="tablist">
      {tabs.map((t) => {
        const on = active === t.id;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={`flex items-center gap-2 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-all ${
              on ? "border-signal bg-signal text-ink-950 shadow-[3px_3px_0_0_rgba(10,18,14,0.9)]" : "border-line bg-ink-900 text-moss hover:border-signal/50 hover:text-fog"
            }`}
          >
            {t.label}
            {t.count != null && t.count > 0 && (
              <span className={`px-1 font-bold ${on ? "bg-ink-950 text-signal" : "bg-ink-700 text-fog"}`}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------- ExternalLink -------------------------------- */

export function ExternalLink({ href, label, description }: { href: string; label: string; description?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 border border-line bg-ink-900/70 p-3 transition-colors hover:border-signal/50 hover:bg-ink-800/70"
    >
      <div>
        <p className="text-sm font-medium text-fog group-hover:text-signal">{label}</p>
        {description && <p className="mt-0.5 text-xs text-moss">{description}</p>}
      </div>
      <svg className="shrink-0 text-moss transition-colors group-hover:text-signal" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
      </svg>
    </a>
  );
}

/* ---------------------------- CopyButton ---------------------------------- */

export function CopyButton({ text, label = "copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const doCopy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };
  return (
    <button onClick={doCopy} className="flex items-center gap-1.5 border border-line bg-ink-800 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-fog transition-colors hover:border-signal hover:text-signal">
      {copied ? <><IconCheck size={11} className="text-phos" /> copied</> : <>{label}</>}
    </button>
  );
}
