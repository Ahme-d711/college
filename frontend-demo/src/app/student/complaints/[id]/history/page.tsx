"use client";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Card, ErrorState, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { BackLink, HistoryTimeline } from "@/components/complaints";

/** STU-06 Complaint History */
export default function ComplaintHistory() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const d = useQuery(() => api.complaints.get(id), [id]);
  return (
    <>
      <BackLink href={`/student/complaints/${id}`} label={t("Back")} />
      <PageHeader
        title={t("Complaint History")}
        subtitle={
          <>
            STU-06 · <span className="ltr-nums">{d.data?.complaint_no}</span> {d.data && `- ${d.data.title}`}
          </>
        }
        badge={d.data && <StatusBadge status={d.data.status} />}
      />
      <Card title={t("Status changes of your complaint, oldest first.")}>
        {d.error ? <ErrorState error={d.error} onRetry={d.reload} /> : d.loading || !d.data ? <TableSkeleton cols={2} /> : <HistoryTimeline items={d.data.history} />}
        <p className="mt-2 text-[11px] text-muted">{t("Every status change is recorded and cannot be edited.")}</p>
      </Card>
    </>
  );
}
