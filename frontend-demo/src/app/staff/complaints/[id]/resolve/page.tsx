"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, DL, ErrorState, Field, inputCls, PageHeader, StatusBadge, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";

/** STF-07 Record Resolution */
export default function RecordResolution() {
  const { id } = useParams<{ id: string }>();
  const { t, nm, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [summary, setSummary] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(undefined);
    try {
      await api.complaints.resolve(c.id, summary);
      toast.success(t("Complaint resolved"));
      router.push(`/staff/complaints/${c.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(e.fieldErrors.summary);
      else toast.error(e);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/staff/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Record resolution")} subtitle={<>STF-07 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} badge={<StatusBadge status={c.status} />} />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          {c.status !== "IN_PROGRESS" ? (
            <Banner tone="red">{t("The complaint must be In Progress to record a resolution.")}</Banner>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <Field label={t("Resolution summary")} required error={err} hint={t("Describe what was done (10-2000 characters). The student will see this text.")} counter={`${summary.length} / 2000`}>
                <textarea rows={7} maxLength={2000} className={inputCls(err)} value={summary} onChange={(e) => setSummary(e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <Button type="submit" variant="success" loading={busy}>
                  {t("Mark as resolved")}
                </Button>
                <Button type="button" variant="secondary" onClick={() => router.back()}>
                  {t("Cancel")}
                </Button>
              </div>
            </form>
          )}
        </Card>
        <Card title={t("Complaint")}>
          <DL
            items={[
              [t("Category"), nm({ name_en: c.category_en, name_ar: c.category_ar })],
              [t("Location"), c.location],
              [t("Submitted"), fmtDate(c.submitted_at)],
            ]}
          />
          <p className="mt-3 text-[12.5px]">{c.description}</p>
        </Card>
      </div>
    </>
  );
}
