"use client";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, DL, ErrorState, PageHeader, StatusBadge, Stars } from "@/components/ui";
import { AttachmentGallery, BackLink, DetailSkeleton } from "@/components/complaints";

/** STU-05 Complaint Details */
export default function StudentComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const { t, nm, fmtDate } = useI18n();
  const d = useQuery(() => api.complaints.get(id), [id]);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const lastRes = c.resolutions[c.resolutions.length - 1];
  const canFeedback = (c.status === "RESOLVED" || c.status === "CLOSED") && !!lastRes && !c.feedback;
  const pendingReopen = c.reopenings.find((r) => r.status === "PENDING");
  const lastDecision = [...c.reopenings].reverse().find((r) => r.status !== "PENDING");

  return (
    <>
      <BackLink href="/student/complaints" label={t("My Complaints")} />
      <PageHeader
        title={
          <>
            <span className="ltr-nums">{c.complaint_no}</span> - {c.title}
          </>
        }
        subtitle="STU-05"
        badge={<StatusBadge status={c.status} className="text-[12px]" />}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card title={t("Complaint")}>
            <DL
              items={[
                [t("Category"), nm({ name_en: c.category_en, name_ar: c.category_ar })],
                [t("Location"), c.location],
                [t("Submitted"), fmtDate(c.submitted_at)],
                [t("Anonymous"), c.is_anonymous ? t("Yes") : t("No")],
              ]}
            />
            <p className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed">{c.description}</p>
            <div className="mt-4">
              <AttachmentGallery items={c.attachments} />
            </div>
          </Card>
          {c.resolutions.length > 0 && (
            <Card title={t("Resolution")}>
              <div className="space-y-4">
                {c.resolutions.map((r) => (
                  <div key={r.id}>
                    <p className="text-[13.5px]">{r.summary}</p>
                    <p className="mt-1 text-[11px] text-muted">
                      {t("Resolved on")} {fmtDate(r.resolved_at)} {c.resolutions.length > 1 && `· #${r.resolution_no}`}
                    </p>
                  </div>
                ))}
                {c.feedback && (
                  <div className="rounded-md bg-[#F6F8FB] p-3">
                    <div className="text-[12px] font-bold text-muted">{t("Your rating")}</div>
                    <Stars value={c.feedback.rating} size={16} />
                    {c.feedback.comment && <p className="mt-1 text-[12.5px]">“{c.feedback.comment}”</p>}
                  </div>
                )}
              </div>
            </Card>
          )}
          {c.status === "REJECTED" && (
            <Banner tone="red">
              <b>{t("Rejected")}:</b> {c.history[c.history.length - 1]?.details}
            </Banner>
          )}
        </div>
        <div className="space-y-5">
          <Card title={t("Status and department")}>
            <DL
              items={[
                [t("Status"), <StatusBadge key="s" status={c.status} />],
                [t("Department"), c.department_en ? nm({ name_en: c.department_en, name_ar: c.department_ar }) : <span className="text-muted">{t("Not assigned yet")}</span>],
                [t("Last update"), fmtDate(c.updated_at, false)],
              ]}
            />
          </Card>
          <Card title={t("Actions")}>
            <div className="grid gap-2.5">
              <Button variant="secondary" href={`/student/complaints/${c.id}/history`}>
                {t("View history")}
              </Button>
              {canFeedback ? (
                <Button href={`/student/complaints/${c.id}/feedback`}>{t("Give feedback")}</Button>
              ) : (
                <Button disabled>{t("Give feedback")}</Button>
              )}
              {c.reopen_eligibility.eligible ? (
                <Button variant="secondary" href={`/student/complaints/${c.id}/reopen`}>
                  {t("Request reopening")}
                </Button>
              ) : (
                <Button variant="secondary" disabled title={c.reopen_eligibility.reason ?? ""}>
                  {t("Request reopening")}
                </Button>
              )}
              <p className="text-[12px] text-muted">{t("Reopening is possible within 14 days after resolution when no request is pending.")}</p>
              {!c.reopen_eligibility.eligible && (c.status === "RESOLVED" || c.status === "CLOSED") && <p className="text-[12px] text-[#8A5A00]">{c.reopen_eligibility.reason}</p>}
              {c.reopen_eligibility.eligible && c.reopen_eligibility.deadline && (
                <p className="text-[12px] text-muted">
                  {t("Deadline")}: {fmtDate(c.reopen_eligibility.deadline)}
                </p>
              )}
              {pendingReopen && <Banner tone="yellow">{t("Reopening Request")}: {t("Pending")}</Banner>}
              {lastDecision && lastDecision.status === "REJECTED" && (
                <Banner tone="red">
                  {t("Reopening rejected")}: {lastDecision.decision_reason}
                </Banner>
              )}
              <p className="text-[12px] italic text-danger">{t("Internal staff notes are never shown here.")}</p>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
