"use client";
import { FilePlus2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Button, Card, EmptyState, ErrorState, PageHeader, Stat, TableSkeleton, Banner } from "@/components/ui";
import { ComplaintCard } from "@/components/complaints";

/** STU-02 Student Dashboard */
export default function StudentDashboard() {
  const { t, fmtNum } = useI18n();
  const { user } = useAuth();
  const d = useQuery(() => api.dashboard.student(), []);
  return (
    <>
      <PageHeader
        title={`${t("Welcome back")}, ${user?.full_name.split(" ")[0]}`}
        subtitle="STU-02"
        actions={
          <Button href="/student/submit">
            <FilePlus2 className="h-4 w-4" /> {t("New complaint")}
          </Button>
        }
      />
      {d.error ? (
        <ErrorState error={d.error} onRetry={d.reload} />
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat loading={d.loading} value={fmtNum(d.data?.total ?? 0)} label={t("Total complaints")} href="/student/complaints" />
            <Stat loading={d.loading} value={fmtNum(d.data?.open ?? 0)} label={t("Open complaints")} color="#2F6FDE" href="/student/complaints" />
            <Stat loading={d.loading} value={fmtNum(d.data?.resolved ?? 0)} label={t("Resolved / Closed")} color="#2E9E5B" href="/student/complaints" />
            <Stat loading={d.loading} value={fmtNum(d.data?.unread ?? 0)} label={t("Unread notifications")} color="#E0662A" href="/student/notifications" />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <Card title={t("Recent complaints")} actions={<Button size="sm" variant="ghost" href="/student/complaints">{t("View all")}</Button>}>
              {d.loading ? (
                <TableSkeleton cols={3} rows={4} />
              ) : !d.data?.recent.length ? (
                <EmptyState text={t("You have not submitted any complaints yet.")} action={<Button href="/student/submit">{t("Submit your first complaint")}</Button>} />
              ) : (
                <div className="grid gap-2">
                  {d.data.recent.map((c) => (
                    <ComplaintCard key={c.id} c={c} href={`/student/complaints/${c.id}`} />
                  ))}
                </div>
              )}
            </Card>
            <div className="space-y-4">
              <Card title={t("Tips")}>
                <ul className="list-disc space-y-1.5 ps-5 text-[13px]">
                  <li>{t("Choose the closest category")}</li>
                  <li>{t("Give the exact location")}</li>
                  <li>{t("Add a clear photo if possible")}</li>
                </ul>
              </Card>
              <Banner tone="yellow">{t("Anonymous complaints show 'Anonymous' to staff. Your identity is never shown to them.")}</Banner>
            </div>
          </div>
        </>
      )}
    </>
  );
}
