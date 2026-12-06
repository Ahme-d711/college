"use client";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { STATUSES } from "@/lib/types";
import { STATUS_COLORS } from "@/lib/workflow";
import { Button, Card, ErrorState, PageHeader, Skeleton, Stat, StatusBadge, SubmitterName, TableSkeleton } from "@/components/ui";

/** ADM-02 Admin Dashboard */
export default function AdminDashboard() {
  const { t, st, nm, fmtNum, lang } = useI18n();
  const d = useQuery(() => api.dashboard.admin(), []);
  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  const data = d.data;
  return (
    <>
      <PageHeader title={t("Admin Dashboard")} subtitle="ADM-02" />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {STATUSES.map((s) => (
          <Stat key={s} loading={d.loading} value={fmtNum(data?.byStatus[s] ?? 0)} label={st(s)} color={STATUS_COLORS[s]} href={`/admin/complaints?status=${s}`} />
        ))}
      </div>
      <div className="mb-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Card title={t("Needs action")}>
          {!data ? (
            <Skeleton className="h-28" />
          ) : (
            <div className="space-y-2.5">
              <Link href="/admin/complaints?status=SUBMITTED" className="block font-bold text-muted hover:underline">
                {fmtNum(data.byStatus.SUBMITTED)} {t("complaints waiting for review")}
              </Link>
              <Link href="/admin/reopening" className="block font-bold text-[#E0662A] hover:underline">
                {fmtNum(data.pendingReopen)} {t("reopening requests pending")}
              </Link>
              <Link href="/admin/complaints?status=ASSIGNED" className="block hover:underline">
                {fmtNum(data.byStatus.ASSIGNED)} {t("assigned, not yet started")}
              </Link>
              <Button variant="secondary" href="/admin/reopening" className="mt-3">
                {t("Open reopening requests")}
              </Button>
            </div>
          )}
        </Card>
        <Card title={t("Complaints by category (30 days)")}>
          {!data ? (
            <Skeleton className="h-52" />
          ) : (
            <div className="h-56" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byCategory.slice(0, 6).map((c) => ({ name: lang === "ar" ? c.name_ar : c.name_en, count: c.count }))} margin={{ top: 18, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E6EBF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6B7A90" }} interval={0} tickFormatter={(v: string) => (v.length > 12 ? v.slice(0, 11) + "…" : v)} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6B7A90" }} />
                  <Tooltip cursor={{ fill: "#F0F4FA" }} />
                  <Bar dataKey="count" fill="#1B8A8F" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="count" position="top" style={{ fontSize: 11, fontWeight: 700, fill: "#1E2A3A" }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
      <Card title={t("Latest complaints")} actions={<Button size="sm" variant="ghost" href="/admin/complaints">{t("View all")}</Button>}>
        {!data ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="zebra w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="bg-[#E8EDF5] text-primary">
                  <th className="px-3 py-2 text-start">{t("Number")}</th>
                  <th className="px-3 py-2 text-start">{t("Title")}</th>
                  <th className="px-3 py-2 text-start">{t("Category")}</th>
                  <th className="px-3 py-2 text-start">{t("Status")}</th>
                  <th className="px-3 py-2 text-start">{t("Submitter")}</th>
                </tr>
              </thead>
              <tbody>
                {data.latest.map((c) => (
                  <tr key={c.id} className="border-b border-border/70">
                    <td className="px-3 py-2">
                      <Link className="ltr-nums font-semibold text-primary hover:underline" href={`/admin/complaints/${c.id}`}>
                        {c.complaint_no}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{c.title}</td>
                    <td className="px-3 py-2">{nm({ name_en: c.category_en, name_ar: c.category_ar })}</td>
                    <td className="px-3 py-2">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-3 py-2">
                      <SubmitterName name={c.submitter_name} masked={c.submitter_masked} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
