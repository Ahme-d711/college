"use client";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Button, Card, EmptyState, ErrorState, PageHeader, Stat, TableSkeleton, Banner } from "@/components/ui";
import { ComplaintCard } from "@/components/complaints";

/** STF-02 Department Staff Dashboard */
export default function StaffDashboard() {
  const { t, fmtNum, lang } = useI18n();
  const { user } = useAuth();
  const d = useQuery(() => api.dashboard.staff(), []);
  return (
    <>
      <PageHeader title={`${t("Welcome back")}, ${user?.full_name.split(" ")[0]}`} subtitle={<>STF-02 · {t("Department")}: <b>{lang === "ar" ? d.data?.department_ar : d.data?.department_en}</b></>} />
      {d.error ? (
        <ErrorState error={d.error} onRetry={d.reload} />
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat loading={d.loading} value={fmtNum(d.data?.assigned ?? 0)} label={t("New (Assigned)")} color="#2F6FDE" href="/staff/complaints" />
            <Stat loading={d.loading} value={fmtNum(d.data?.inProgress ?? 0)} label={t("In progress")} color="#D98E04" href="/staff/complaints" />
            <Stat loading={d.loading} value={fmtNum(d.data?.resolved30 ?? 0)} label={t("Resolved (30 days)")} color="#2E9E5B" />
            <Stat loading={d.loading} value={fmtNum(d.data?.unread ?? 0)} label={t("Unread notifications")} color="#E0662A" href="/staff/notifications" />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <Card title={t("Work queue")} actions={<Button size="sm" variant="ghost" href="/staff/complaints">{t("View all")}</Button>}>
              {d.loading ? (
                <TableSkeleton cols={3} rows={4} />
              ) : !d.data?.queue.length ? (
                <EmptyState text={t("Nothing waiting — great job!")} />
              ) : (
                <div className="grid gap-2">
                  {d.data.queue.map((c) => (
                    <ComplaintCard key={c.id} c={c} href={`/staff/complaints/${c.id}`} showSubmitter />
                  ))}
                </div>
              )}
            </Card>
            <div className="space-y-3">
              <Banner tone="yellow">{t("Anonymous complaints show 'Anonymous' to staff. Your identity is never shown to them.").split(".")[0]}.</Banner>
              <Banner tone="blue">{t("Only valid transitions for your role are listed.")} (T-06, T-09)</Banner>
            </div>
          </div>
        </>
      )}
    </>
  );
}
