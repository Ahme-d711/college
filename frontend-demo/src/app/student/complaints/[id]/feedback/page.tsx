"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, ErrorState, Field, inputCls, PageHeader, Stars, StatusBadge, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";

/** STU-09 Feedback */
export default function FeedbackPage() {
  const { id } = useParams<{ id: string }>();
  const { t, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const res = c.resolutions[c.resolutions.length - 1];
  const resolved = c.status === "RESOLVED" || c.status === "CLOSED";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrs({});
    try {
      await api.feedback.submit(c.id, rating, comment);
      toast.success(t("Thank you for your feedback"));
      router.push(`/student/complaints/${c.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrs(e.fieldErrors);
      else toast.error(e);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/student/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Feedback")} subtitle={<>STU-09 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} badge={<StatusBadge status={c.status} />} />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card title={t("Rate the resolution")}>
          {!resolved || !res ? (
            <Banner tone="yellow">{t("Feedback is available after the complaint is resolved.")}</Banner>
          ) : c.feedback ? (
            <div className="space-y-2">
              <Banner tone="green">{t("You already rated this resolution.")}</Banner>
              <Stars value={c.feedback.rating} />
              {c.feedback.comment && <p>“{c.feedback.comment}”</p>}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Stars value={rating} onChange={setRating} size={32} />
                {errs.rating && <p className="mt-1 text-[11px] text-danger">{errs.rating}</p>}
              </div>
              <Field label={t("Comment (optional)")} error={errs.comment} counter={`${comment.length} / 1000`}>
                <textarea rows={4} maxLength={1000} className={inputCls(errs.comment)} value={comment} onChange={(e) => setComment(e.target.value)} />
              </Field>
              <Button type="submit" loading={busy}>
                {t("Send feedback")}
              </Button>
              <p className="text-[12px] text-muted">{t("Feedback can be given once per resolution.")}</p>
            </form>
          )}
        </Card>
        <Card title={t("Latest resolution")}>
          {res ? (
            <>
              <p>{res.summary}</p>
              <p className="mt-2 text-[11px] text-muted">
                {t("Resolved on")} {fmtDate(res.resolved_at)}
              </p>
            </>
          ) : (
            <p className="text-muted">—</p>
          )}
        </Card>
      </div>
    </>
  );
}
