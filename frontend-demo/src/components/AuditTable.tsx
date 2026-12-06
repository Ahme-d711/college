"use client";
import Link from "next/link";
import type { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { EmptyState, ErrorState, Pagination, TableSkeleton, cx } from "./ui";

type AuditPage = Awaited<ReturnType<typeof api.audit.list>>;

export function AuditTable({
  q,
  compact,
  onPage,
}: {
  q: { data: AuditPage | null; loading: boolean; error: Error | null; reload: () => void };
  compact?: boolean;
  onPage?: (p: number) => void;
}) {
  const { t, fmtDate } = useI18n();
  if (q.error) return <ErrorState error={q.error} onRetry={q.reload} />;
  if (!q.data) return <TableSkeleton rows={4} />;
  const rows = compact ? q.data.items.slice(0, 6) : q.data.items;
  if (!rows.length) return <EmptyState text={t("No results")} />;
  return (
    <div className={cx(q.loading && "opacity-50")}>
      <div className="overflow-x-auto">
        <table className="zebra w-full min-w-[720px] text-[12.5px]">
          <thead>
            <tr className="bg-[#E8EDF5] text-primary">
              <th className="px-3 py-2 text-start">{t("Time")}</th>
              <th className="px-3 py-2 text-start">{t("Event")}</th>
              <th className="px-3 py-2 text-start">{t("Actor")}</th>
              <th className="px-3 py-2 text-start">{t("Complaint")}</th>
              <th className="px-3 py-2 text-start">{t("Outcome")}</th>
              <th className="px-3 py-2 text-start">{t("Justification")} / {t("Details")}</th>
              {!compact && <th className="px-3 py-2 text-start">{t("IP address")}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-border/70 align-top">
                <td className="whitespace-nowrap px-3 py-2 text-muted">{fmtDate(a.created_at)}</td>
                <td className="px-3 py-2 font-mono text-[11px]">{a.event_type}</td>
                <td className="px-3 py-2">{a.actor_name}</td>
                <td className="px-3 py-2">
                  {a.complaint_no ? (
                    <Link className="ltr-nums text-primary hover:underline" href={`/admin/complaints/${a.complaint_id}`}>
                      {a.complaint_no}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2">
                  <span className={cx("rounded px-1.5 py-0.5 text-[10px] font-bold text-white", a.outcome === "SUCCESS" ? "bg-success" : a.outcome === "DENIED" ? "bg-danger" : "bg-[#D98E04]")}>{a.outcome}</span>
                </td>
                <td className="max-w-[320px] px-3 py-2">{a.justification ?? a.details ?? "—"}</td>
                {!compact && <td className="ltr-nums px-3 py-2 text-muted">{a.ip_address}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!compact && onPage && <Pagination page={q.data.page} totalPages={q.data.totalPages} total={q.data.total} onChange={onPage} />}
    </div>
  );
}
