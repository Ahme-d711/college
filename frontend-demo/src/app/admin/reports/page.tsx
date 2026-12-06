"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { downloadCsv, useQuery } from "@/lib/hooks";
import { statusLabelEn, useI18n } from "@/lib/i18n";
import { STATUS_COLORS } from "@/lib/workflow";
import { Button, Card, ErrorState, Field, inputCls, PageHeader, Select, Skeleton, Stat, useToast } from "@/components/ui";

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** ADM-10 Reports */
export default function ReportsPage() {
  const { t, st, nm, fmtNum, lang } = useI18n();
  const toast = useToast();
  const deps = useQuery(() => api.lookups.departments(false), []);
  const [form, setForm] = useState({ from: iso(new Date(Date.now() - 90 * 864e5)), to: iso(new Date()), departmentId: "" });
  const [params, setParams] = useState(form);
  const r = useQuery(() => api.reports.generate(params), [JSON.stringify(params)]);
  const data = r.data;

  const exportCsv = () => {
    if (!data) return;
    const k = data.kpis;
    const dep = deps.data?.find((d) => d.id === params.departmentId)?.name_en ?? "All";
    downloadCsv(`collegecare-report_${params.from}_${params.to}.csv`, [
      ["CollegeCare report", `${params.from} to ${params.to}`, `Department: ${dep}`],
      [],
      ["KPI", "Value"],
      ["Complaints in range", k.count],
      ["Avg. resolution time (days)", k.avgResolutionDays.toFixed(2)],
      ["Reopening rate (%)", (k.reopeningRate * 100).toFixed(1)],
      ["Average rating", k.avgRating.toFixed(2)],
      [],
      ["Status", "Complaints"],
      ...data.byStatus.map((s) => [statusLabelEn[s.status], s.count]),
      [],
      ["Category", "Complaints"],
      ...data.byCategory.map((c) => [c.name_en, c.count]),
      [],
      ["Department", "Complaints", "Avg. resolution (days)", "Reopened", "Avg. rating"],
      ...data.byDepartment.map((d) => [d.name_en, d.count, d.avgResolutionDays.toFixed(1), d.reopened, d.avgRating ? d.avgRating.toFixed(1) : ""]),
    ]);
    toast.success(`${t("Export CSV")} ✓`);
  };

  const chartLoading = !data;

  return (
    <>
      <PageHeader title={t("Reports")} subtitle="ADM-10" />
      <Card className="mb-5" bodyClass="p-3 sm:p-4">
        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <Field label={t("From")}>
            <input type="date" className={inputCls()} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
          </Field>
          <Field label={t("To")}>
            <input type="date" className={inputCls()} value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
          </Field>
          <Field label={t("Department")}>
            <Select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">{t("All")}</option>
              {deps.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {nm(d)}
                </option>
              ))}
            </Select>
          </Field>
          <div className="pb-5">
            <Button loading={r.loading} onClick={() => setParams({ ...form })} className="w-full">
              {t("Generate")}
            </Button>
          </div>
          <div className="pb-5">
            <Button variant="secondary" disabled={!data} onClick={exportCsv} className="w-full">
              <Download className="h-4 w-4" /> {t("Export CSV")}
            </Button>
          </div>
        </div>
      </Card>

      {r.error ? (
        <ErrorState error={r.error} onRetry={r.reload} />
      ) : (
        <div className={r.loading && data ? "opacity-60 transition" : "transition"}>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat loading={!data} value={fmtNum(data?.kpis.count ?? 0)} label={t("Complaints in range")} />
            <Stat loading={!data} value={`${fmtNum(data?.kpis.avgResolutionDays ?? 0, 1)} ${t("days")}`} label={t("Avg. resolution time")} color="#1B8A8F" />
            <Stat loading={!data} value={`${fmtNum((data?.kpis.reopeningRate ?? 0) * 100)}%`} label={t("Reopening rate")} color="#E0662A" />
            <Stat loading={!data} value={`${fmtNum(data?.kpis.avgRating ?? 0, 1)} / 5`} label={t("Average rating")} color="#D9A404" />
          </div>
          <div className="mb-5 grid gap-5 lg:grid-cols-2">
            <Card title={t("Complaints by category")}>
              {chartLoading ? (
                <Skeleton className="h-64" />
              ) : (
                <div className="h-64" dir="ltr">
                  <ResponsiveContainer>
                    <BarChart data={data.byCategory.map((c) => ({ name: lang === "ar" ? c.name_ar : c.name_en, count: c.count }))} margin={{ top: 18, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#E6EBF2" />
                      <XAxis dataKey="name" interval={0} tick={{ fontSize: 10, fill: "#6B7A90" }} tickFormatter={(v: string) => (v.length > 10 ? v.slice(0, 9) + "…" : v)} />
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
            <Card title={t("Complaints by status")}>
              {chartLoading ? (
                <Skeleton className="h-64" />
              ) : (
                <div className="h-64" dir="ltr">
                  <ResponsiveContainer>
                    <BarChart data={data.byStatus.map((s) => ({ name: st(s.status), status: s.status, count: s.count }))} margin={{ top: 18, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#E6EBF2" />
                      <XAxis dataKey="name" interval={0} tick={{ fontSize: 10, fill: "#6B7A90" }} tickFormatter={(v: string) => (v.length > 9 ? v.slice(0, 8) + "…" : v)} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6B7A90" }} />
                      <Tooltip cursor={{ fill: "#F0F4FA" }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {data.byStatus.map((s) => (
                          <Cell key={s.status} fill={STATUS_COLORS[s.status]} />
                        ))}
                        <LabelList dataKey="count" position="top" style={{ fontSize: 11, fontWeight: 700, fill: "#1E2A3A" }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>
          <Card title={t("Submitted vs resolved over time")} className="mb-5">
            {chartLoading ? (
              <Skeleton className="h-56" />
            ) : (
              <div className="h-56" dir="ltr">
                <ResponsiveContainer>
                  <LineChart data={data.trend} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#E6EBF2" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6B7A90" }} tickFormatter={(v: string) => v.slice(5)} minTickGap={20} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6B7A90" }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="submitted" name={lang === "ar" ? "المقدمة" : "Submitted"} stroke="#1F3A5F" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="resolved" name={lang === "ar" ? "المحلولة" : "Resolved"} stroke="#2E9E5B" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
          <Card title={t("By department")}>
            {chartLoading ? (
              <Skeleton className="h-32" />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="zebra w-full min-w-[560px] text-[13px]">
                    <thead>
                      <tr className="bg-[#E8EDF5] text-primary">
                        <th className="px-3 py-2 text-start">{t("Department")}</th>
                        <th className="px-3 py-2 text-start">{t("Complaints")}</th>
                        <th className="px-3 py-2 text-start">{t("Avg. resolution (days)")}</th>
                        <th className="px-3 py-2 text-start">{t("Reopened")}</th>
                        <th className="px-3 py-2 text-start">{t("Avg. rating")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.byDepartment.map((d) => (
                        <tr key={d.id} className="border-b border-border/70">
                          <td className="px-3 py-2 font-semibold">{nm(d)}</td>
                          <td className="px-3 py-2">{fmtNum(d.count)}</td>
                          <td className="px-3 py-2">{fmtNum(d.avgResolutionDays, 1)}</td>
                          <td className="px-3 py-2">{fmtNum(d.reopened)}</td>
                          <td className="px-3 py-2">{d.avgRating ? fmtNum(d.avgRating, 1) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-end text-[11px] italic text-warning-text">{t("Aggregated data only - no identities")}</p>
              </>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
