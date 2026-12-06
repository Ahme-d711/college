"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Info, Inbox, Loader2, RefreshCw, Star, X, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { Status } from "@/lib/types";
import { STATUS_COLORS } from "@/lib/workflow";
import { ApiError } from "@/lib/api";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ---------------- Buttons ---------------- */
type Variant = "primary" | "secondary" | "danger" | "success" | "ghost";
const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-700 border border-primary",
  secondary: "bg-white text-primary border border-primary hover:bg-primary-50",
  danger: "bg-danger text-white border border-danger hover:brightness-95",
  success: "bg-success text-white border border-success hover:brightness-95",
  ghost: "bg-transparent text-primary border border-transparent hover:bg-primary-50",
};

export function Button({
  variant = "primary",
  loading,
  className,
  children,
  href,
  size = "md",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean; href?: string; size?: "sm" | "md" }) {
  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-[#E3E8EF] disabled:text-[#9AA6B8] disabled:border-[#E3E8EF] whitespace-nowrap",
    size === "md" ? "h-9 px-4 text-[13px]" : "h-8 px-3 text-xs",
    VARIANTS[variant],
    className
  );
  if (href && !rest.disabled)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button className={cls} disabled={loading || rest.disabled} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/* ---------------- Cards ---------------- */
export function Card({ title, actions, children, className, bodyClass }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={cx("rounded-lg border border-border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]", className)}>
      {title && (
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 className="text-[14px] font-bold text-primary">{title}</h2>
          {actions}
        </header>
      )}
      <div className={cx("p-4", bodyClass)}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions, badge }: { title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold leading-tight text-primary">{title}</h1>
        {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {badge}
        {actions}
      </div>
    </div>
  );
}

/* ---------------- Status badge ---------------- */
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const { st } = useI18n();
  return (
    <span className={cx("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white", className)} style={{ background: STATUS_COLORS[status] }}>
      {st(status)}
    </span>
  );
}

export function SubmitterName({ name, masked }: { name: string | null; masked: boolean }) {
  const { t } = useI18n();
  if (masked || !name) return <span className="font-bold text-[#8A5A00]">{t("Anonymous")}</span>;
  return <span>{name}</span>;
}

/* ---------------- Form fields ---------------- */
export function Field({ label, required, error, hint, children, counter }: { label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode; counter?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-bold text-text">
        {label} {required && <span className="text-danger">*</span>}
      </span>
      {children}
      <span className="mt-1 flex justify-between gap-2 text-[11px]">
        <span className={error ? "text-danger" : "text-muted"}>{error || hint}</span>
        {counter && <span className="text-muted tabular-nums">{counter}</span>}
      </span>
    </label>
  );
}

export const inputCls = (err?: string) =>
  cx(
    "w-full rounded-md border bg-white px-3 py-2 text-[13px] text-text outline-none transition placeholder:text-[#9AA6B8] focus:border-primary focus:ring-2 focus:ring-primary/15",
    err ? "border-danger" : "border-border"
  );

/* ---------------- Feedback states ---------------- */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded bg-[#E6EBF2]", className)} />;
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-3">
          {Array.from({ length: cols }).map((__, j) => (
            <Skeleton key={j} className={cx("h-8", j === 1 ? "flex-[3]" : "flex-1")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ text, action }: { text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <Inbox className="h-10 w-10 text-[#B5C0D0]" />
      <p className="text-[13px] text-muted">{text}</p>
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-danger/30 bg-[#FDECEA] py-10 text-center">
      <XCircle className="h-8 w-8 text-danger" />
      <div>
        <p className="font-bold text-danger">{t("Something went wrong")}</p>
        <p className="text-[12px] text-[#8b2a20]">
          {error.message} {error instanceof ApiError && <span className="opacity-70">(HTTP {error.status})</span>}
        </p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> {t("Retry")}
        </Button>
      )}
    </div>
  );
}

export function Banner({ tone, children, className }: { tone: "yellow" | "red" | "green" | "blue"; children: React.ReactNode; className?: string }) {
  const map = {
    yellow: "bg-warning-bg border-[#E9C86B] text-warning-text",
    red: "bg-[#FDECEA] border-danger text-danger",
    green: "bg-[#E6F5EC] border-success text-[#1E6B3D]",
    blue: "bg-[#EAF1FB] border-[#9DB8E6] text-primary",
  };
  const Icon = tone === "red" ? AlertTriangle : tone === "green" ? CheckCircle2 : Info;
  return (
    <div className={cx("flex gap-2 rounded-md border px-3 py-2.5 text-[12.5px]", map[tone], className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, children, footer, tone }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; tone?: "danger" }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0E1A2B]/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal className="max-h-[92vh] w-full overflow-auto rounded-t-xl bg-white shadow-xl sm:max-w-lg sm:rounded-xl" onClick={(e) => e.stopPropagation()}>
        <div className={cx("flex items-center justify-between border-b px-5 py-3", tone === "danger" ? "border-danger/30 bg-[#FDECEA]" : "border-border")}>
          <h3 className={cx("text-[15px] font-bold", tone === "danger" ? "text-danger" : "text-primary")}>{title}</h3>
          <button onClick={onClose} className="rounded p-1 text-muted hover:bg-black/5" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- Toasts ---------------- */
interface Toast {
  id: number;
  tone: "success" | "error" | "info";
  text: string;
}
const ToastCtx = createContext<(tone: Toast["tone"], text: string) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((tone: Toast["tone"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, tone, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 end-4 start-4 z-[60] flex flex-col items-end gap-2 sm:start-auto">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cx(
              "pointer-events-auto flex w-full max-w-sm items-start gap-2 rounded-lg border px-4 py-3 text-[13px] shadow-lg animate-[slidein_.2s_ease-out]",
              t.tone === "success" && "border-success/40 bg-[#E6F5EC] text-[#1E6B3D]",
              t.tone === "error" && "border-danger/40 bg-[#FDECEA] text-[#8b2a20]",
              t.tone === "info" && "border-border bg-white text-text"
            )}
          >
            {t.tone === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : t.tone === "error" ? <XCircle className="h-4 w-4 shrink-0" /> : <Info className="h-4 w-4 shrink-0" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast() {
  const push = useContext(ToastCtx);
  return {
    success: (t: string) => push("success", t),
    error: (e: unknown) => push("error", e instanceof Error ? e.message : String(e)),
    info: (t: string) => push("info", t),
  };
}

/* ---------------- Pagination ---------------- */
export function Pagination({ page, totalPages, total, onChange }: { page: number; totalPages: number; total: number; onChange: (p: number) => void }) {
  const { t, fmtNum, dir } = useI18n();
  const Prev = dir === "rtl" ? ChevronRight : ChevronLeft;
  const Nxt = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
      <span>
        {fmtNum(total)} {t("results")} · {t("Page")} {fmtNum(page)} {t("of")} {fmtNum(totalPages)}
      </span>
      <div className="flex gap-1">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <Prev className="h-4 w-4" /> {t("Previous")}
        </Button>
        <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          {t("Next")} <Nxt className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Stars ---------------- */
export function Stars({ value, onChange, size = 20 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  return (
    <div className="inline-flex gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" disabled={!onChange} onClick={() => onChange?.(i)} className={cx(onChange && "cursor-pointer hover:scale-110 transition")} aria-label={`${i} stars`}>
          <Star style={{ width: size, height: size }} className={i <= value ? "fill-[#F2B01E] text-[#F2B01E]" : "text-[#C9D2DE]"} />
        </button>
      ))}
    </div>
  );
}

/* ---------------- Stat tile ---------------- */
export function Stat({ value, label, color, href, loading }: { value: React.ReactNode; label: string; color?: string; href?: string; loading?: boolean }) {
  const body = (
    <div className="h-full rounded-lg border border-border bg-white px-4 py-3 transition hover:shadow-sm">
      {loading ? <Skeleton className="mb-1 h-8 w-14" /> : <div className="text-[28px] font-bold leading-tight tabular-nums" style={{ color: color ?? "#1F3A5F" }}>{value}</div>}
      <div className="text-[12px] text-muted">{label}</div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

/* ---------------- Detail row ---------------- */
export function DL({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-4 gap-y-2.5 text-[13px]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd className="min-w-0 break-words text-text">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string; count?: number }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
      {tabs.map((tb) => (
        <button
          key={tb.id}
          onClick={() => onChange(tb.id)}
          className={cx(
            "whitespace-nowrap rounded-md border px-3.5 py-1.5 text-[12.5px] font-bold transition",
            active === tb.id ? "border-primary bg-primary text-white" : "border-border bg-[#E8EDF5] text-primary hover:bg-[#DCE4F0]"
          )}
        >
          {tb.label}
          {tb.count !== undefined && <span className="ms-1.5 rounded-full bg-black/10 px-1.5 text-[10px]">{tb.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  const { error, className, ...rest } = props;
  return <select {...rest} className={cx(inputCls(error), "h-9 py-0", className)} />;
}
