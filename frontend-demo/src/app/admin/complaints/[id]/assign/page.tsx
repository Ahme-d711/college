"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { allowedActions } from "@/lib/workflow";
import { Banner, Button, Card, ErrorState, Field, inputCls, PageHeader, Select, StatusBadge, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";

/** ADM-05 Assign / Reassign */
export default function AssignPage() {
  const { id } = useParams<{ id: string }>();
  const { t, nm, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const deps = useQuery(() => api.lookups.departments(true), []);
  const cats = useQuery(() => api.lookups.categories(false), []);
  const [dep, setDep] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const actions = allowedActions(c.status, "ADMIN");
  const isReassign = actions.includes("reassign");
  const can = isReassign || actions.includes("assign");
  const suggested = cats.data?.find((x) => x.id === c.category_id)?.default_department_id ?? "";
  const selected = dep ?? (isReassign ? "" : suggested);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrs({});
    try {
      await api.complaints.assign(c.id, selected, reason);
      toast.success(t("Complaint assigned"));
      router.push(`/admin/complaints/${c.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrs(e.fieldErrors);
      else toast.error(e);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/admin/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Assign / Reassign")} subtitle={<>ADM-05 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} badge={<StatusBadge status={c.status} />} />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card>
          {!can ? (
            <Banner tone="red">
              {c.status === "SUBMITTED" ? `${t("Start review")} (T-02) → ${t("Assign")} (T-04)` : t("Only actions valid for the current status are enabled.")}
            </Banner>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              {isReassign && (
                <Banner tone="blue">
                  {t("Current department")}: <b>{nm({ name_en: c.department_en, name_ar: c.department_ar })}</b> · {c.status === "ASSIGNED" ? "T-07" : "T-08"}
                </Banner>
              )}
              <Field label={t("Department")} required error={errs.departmentId} hint={suggested ? `${t("Suggested department")}: ${nm(deps.data?.find((x) => x.id === suggested))}` : undefined}>
                <Select error={errs.departmentId} value={selected} onChange={(e) => setDep(e.target.value)}>
                  <option value="">—</option>
                  {deps.data?.map((x) => (
                    <option key={x.id} value={x.id}>
                      {nm(x)} {x.id === suggested ? "★" : ""}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={isReassign ? t("Reassignment reason") : t("Assignment note (optional)")} required={isReassign} error={errs.reason}>
                <textarea rows={3} className={inputCls(errs.reason)} value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <Button type="submit" loading={busy}>
                  {isReassign ? t("Reassign") : t("Assign")}
                </Button>
                <Button type="button" variant="secondary" onClick={() => router.back()}>
                  {t("Cancel")}
                </Button>
              </div>
            </form>
          )}
        </Card>
        <Card title={t("Assignment history")}>
          {c.assignments.length === 0 ? (
            <p className="text-muted">{t("Not assigned yet")}</p>
          ) : (
            <ul className="space-y-2 text-[12.5px]">
              {[...c.assignments].reverse().map((a) => (
                <li key={a.id} className="border-b border-border pb-2 last:border-0">
                  <b>{nm({ name_en: a.department_en, name_ar: a.department_ar })}</b>
                  <div className="text-[11px] text-muted">
                    {a.assigned_by_name} · {fmtDate(a.assigned_at)}
                  </div>
                  {a.reason && <div>{a.reason}</div>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
