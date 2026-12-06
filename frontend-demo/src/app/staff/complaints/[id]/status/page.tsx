"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { TRANSITIONS } from "@/lib/workflow";
import { Banner, Button, Card, ErrorState, Field, inputCls, PageHeader, StatusBadge, cx, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";

/** STF-05 Update Status */
export default function UpdateStatus() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [choice, setChoice] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const options = TRANSITIONS.filter((tr) => tr.from === c.status && tr.role === "DEPARTMENT_STAFF");

  const submit = async () => {
    const tr = options.find((o) => o.code === choice);
    if (!tr) return;
    if (tr.action === "resolve") {
      router.push(`/staff/complaints/${c.id}/resolve`);
      return;
    }
    setBusy(true);
    try {
      await api.complaints.startProgress(c.id, note);
      toast.success(t("Status updated"));
      router.push(`/staff/complaints/${c.id}`);
    } catch (e) {
      toast.error(e);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/staff/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Update status")} subtitle={<>STF-05 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-muted">{t("Current status")}:</span> <StatusBadge status={c.status} />
          </div>
          {options.length === 0 ? (
            <Banner tone="yellow">{t("No status change is available for you in the current status.")}</Banner>
          ) : (
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-[13px] font-bold">{t("New status")} *</span>
                <div className="grid gap-2">
                  {options.map((o) => (
                    <label key={o.code} className={cx("flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5", choice === o.code ? "border-primary bg-primary-50" : "border-border")}>
                      <input type="radio" name="st" checked={choice === o.code} onChange={() => setChoice(o.code)} />
                      <StatusBadge status={o.to} />
                      <span className="text-[11px] text-muted">{o.code}</span>
                    </label>
                  ))}
                </div>
              </div>
              {choice && options.find((o) => o.code === choice)?.action === "startProgress" && (
                <Field label={t("Optional internal note")} hint={t("INTERNAL — visible to staff and admins only, never to the student.")}>
                  <textarea rows={3} className={inputCls()} value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
              )}
              <div className="flex gap-2">
                <Button onClick={submit} disabled={!choice} loading={busy}>
                  {t("Save")}
                </Button>
                <Button variant="secondary" onClick={() => router.back()}>
                  {t("Cancel")}
                </Button>
              </div>
            </div>
          )}
        </Card>
        <Card title={t("Tips")}>
          <p className="text-[12.5px] text-muted">{t("Only valid transitions for your role are listed.")}</p>
          <ul className="mt-2 space-y-1 text-[12px]">
            <li>T-06: Assigned → In Progress</li>
            <li>T-09: In Progress → Resolved ({t("Resolution summary")} *)</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
