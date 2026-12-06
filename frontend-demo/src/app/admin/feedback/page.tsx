"use client";
import Link from "next/link";
import { useState } from "react";
import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { downloadCsv, useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Button, Card, EmptyState, ErrorState, PageHeader, Pagination, Select, Skeleton, Stars, Stat, TableSkeleton, cx } from "@/components/ui";

/** ADM-11 Feedback */
export default function FeedbackAdmin() {
  const { t, nm, fmtNum, fmtDate } = useI18n();
  const deps = useQuery(() => api.lookups.departments(false), []);
  const [q, setQ] = useState({ page: 1, rating: 0, departmentId: "" });
  const list = useQuery(() => api.feedback.list(q), [JSON.stringify(q)]);
  const data = list.data;

  const exportCsv = async () => {
    const all = await api.feedback.list({ ...q, page: 1, pageSize: 100000 });
    downloadCsv("feedback.csv", [["Complaint", "Title", "Department", "Rating", "Comment", "Submitted"], ...all.items.map((f) => [f.complaint.complaint_no, f.complaint.title, f.complaint.department_en, f.rating, f.comment, f.submitted_at])]);
  };

  return (
    <>
      <PageHeader
        title={t("Feedback")}
        subtitle="ADM-11"
        actions={
          <Button variant="secondary" onClick={exportCsv} disabled={!data}>
            <Download className="h-4 w-4" /> {t("Export CSV")}
          </Button>
        }
      />
      <div className="mb-5 grid gap-5 lg:grid-cols-[260px_1fr]">
        <div className="grid gap-3">
          <Stat loading={!data} value={`${fmtNum(data?.average ?? 0, 1)} / 5`} label={t("Average rating")} color="#D9A404" />
          <Stat loading={!data} value={fmtNum(data?.total ?? 0)} label={t("results")} />
        </div>
        <Card title={t("Rating distribution")}>
          {!data ? (
            <Skeleton className="h-40" />
          ) : (
            <div className="h-40" dir="ltr">
              <ResponsiveContainer>
                <BarChart data={data.distribution.map((d) => ({ name: `${d.stars}★`, count: d.count }))} margin={{ top: 16, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E6EBF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                  <Bar dataKey="count" fill="#F2B01E" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="count" position="top" style={{ fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
      <Card bodyClass="p-3 sm:p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:w-1/2">
          <Select value={q.rating} onChange={(e) => setQ({ ...q, rating: Number(e.target.value), page: 1 })}>
            <option value={0}>{t("Rating")}: {t("All")}</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                {"★".repeat(s)}
              </option>
            ))}
          </Select>
          <Select value={q.departmentId} onChange={(e) => setQ({ ...q, departmentId: e.target.value, page: 1 })}>
            <option value="">{t("Department")}: {t("All")}</option>
            {deps.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {nm(d)}
              </option>
            ))}
          </Select>
        </div>
        {list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : !data ? (
          <TableSkeleton />
        ) : !data.items.length ? (
          <EmptyState text={t("No feedback yet.")} />
        ) : (
          <div className={cx(list.loading && "opacity-50")}>
            <div className="overflow-x-auto">
              <table className="zebra w-full min-w-[680px] text-[13px]">
                <thead>
                  <tr className="bg-[#E8EDF5] text-primary">
                    <th className="px-3 py-2 text-start">{t("Complaint")}</th>
                    <th className="px-3 py-2 text-start">{t("Department")}</th>
                    <th className="px-3 py-2 text-start">{t("Rating")}</th>
                    <th className="px-3 py-2 text-start">{t("Comment")}</th>
                    <th className="px-3 py-2 text-start">{t("Submitted")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((f) => (
                    <tr key={f.id} className="border-b border-border/70">
                      <td className="px-3 py-2">
                        <Link href={`/admin/complaints/${f.complaint_id}`} className="ltr-nums font-semibold text-primary hover:underline">
                          {f.complaint.complaint_no}
                        </Link>
                        <div className="text-[11px] text-muted">{f.complaint.title}</div>
                      </td>
                      <td className="px-3 py-2">{nm({ name_en: f.complaint.department_en, name_ar: f.complaint.department_ar })}</td>
                      <td className="px-3 py-2">
                        <Stars value={f.rating} size={14} />
                      </td>
                      <td className="max-w-[260px] px-3 py-2">{f.comment ?? <span className="text-muted">—</span>}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-muted">{fmtDate(f.submitted_at, false)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onChange={(p) => setQ({ ...q, page: p })} />
          </div>
        )}
      </Card>
    </>
  );
}
