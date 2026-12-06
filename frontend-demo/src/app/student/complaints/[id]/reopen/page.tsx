"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, DL, ErrorState, Field, inputCls, PageHeader, StatusBadge, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";

/** STU-08 Reopening Request */
export default function ReopenRequest() {
  const { id } = useParams<{ id: string }>();
  const { t, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const res = c.resolutions[c.resolutions.length - 1];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(undefined);
    try {
      await api.complaints.requestReopen(c.id, reason);
      toast.success(t("Reopening request sent"));
      router.push(`/student/complaints/${c.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(e.fieldErrors.reason);
      else toast.error(e);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/student/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Reopening Request")} subtitle={<>STU-08 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} badge={<StatusBadge status={c.status} />} />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card>
          {!c.reopen_eligibility.eligible ? (
            <Banner tone="red">{c.reopen_eligibility.reason}</Banner>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <Field label={t("Reason")} required error={err} counter={`${reason.length} / 1000`}>
                <textarea rows={6} maxLength={1000} className={inputCls(err)} placeholder={t("Why should this complaint be reopened?")} value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <Button type="submit" loading={busy}>
                  {t("Send request")}
                </Button>
                <Button type="button" variant="secondary" onClick={() => router.back()}>
                  {t("Cancel")}
                </Button>
              </div>
            </form>
          )}
        </Card>
        <Card title={t("Latest resolution")}>
          {res && (
            <>
              <p className="mb-3">{res.summary}</p>
              <DL
                items={[
                  [t("Resolved on"), fmtDate(res.resolved_at)],
                  [t("Deadline"), fmtDate(c.reopen_eligibility.deadline)],
                ]}
              />
            </>
          )}
          <p className="mt-3 text-[12px] text-muted">{t("Reopening is possible within 14 days after resolution when no request is pending.")}</p>
        </Card>
      </div>
    </>
  );
}
