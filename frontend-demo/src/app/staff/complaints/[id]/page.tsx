"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { allowedActions } from "@/lib/workflow";
import { Banner, Button, Card, DL, ErrorState, PageHeader, StatusBadge, SubmitterName, Tabs } from "@/components/ui";
import { AttachmentGallery, BackLink, DetailSkeleton, HistoryTimeline } from "@/components/complaints";
import { NotesList } from "@/components/NotesList";

/** STF-04 Complaint Details (Staff) */
export default function StaffComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const { t, nm, fmtDate } = useI18n();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [tab, setTab] = useState("overview");

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const actions = allowedActions(c.status, "DEPARTMENT_STAFF");
  const canNote = c.status !== "CLOSED" && c.status !== "REJECTED";

  return (
    <>
      <BackLink href="/staff/complaints" label={t("Assigned Complaints")} />
      <PageHeader title={<><span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} subtitle="STF-04" badge={<StatusBadge status={c.status} className="text-[12px]" />} />
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: t("Overview") },
          { id: "history", label: t("History"), count: c.history.length },
          { id: "notes", label: t("Internal notes"), count: c.notes.length },
          { id: "resolutions", label: t("Resolutions"), count: c.resolutions.length },
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          {tab === "overview" && (
            <Card>
              <DL
                items={[
                  [t("Category"), nm({ name_en: c.category_en, name_ar: c.category_ar })],
                  [t("Location"), c.location],
                  [t("Submitted"), fmtDate(c.submitted_at)],
                  [t("Submitter"), <SubmitterName key="s" name={c.submitter_name} masked={c.submitter_masked} />],
                  [t("Department"), nm({ name_en: c.department_en, name_ar: c.department_ar })],
                ]}
              />
              {c.submitter_masked && <Banner tone="yellow" className="mt-3">{t("This complaint is anonymous.")}</Banner>}
              <p className="mt-4 whitespace-pre-line text-[13.5px]">{c.description}</p>
              <div className="mt-4">
                <AttachmentGallery items={c.attachments} />
              </div>
            </Card>
          )}
          {tab === "history" && (
            <Card>
              <HistoryTimeline items={c.history} />
            </Card>
          )}
          {tab === "notes" && (
            <Card title={t("Internal notes")}>
              <Banner tone="yellow" className="mb-3">{t("INTERNAL — visible to staff and admins only, never to the student.")}</Banner>
              <NotesList notes={c.notes} />
            </Card>
          )}
          {tab === "resolutions" && (
            <Card>
              {c.resolutions.length === 0 ? (
                <p className="text-muted">—</p>
              ) : (
                c.resolutions.map((r) => (
                  <div key={r.id} className="mb-3 border-b border-border pb-3 last:border-0">
                    <div className="text-[11px] font-bold text-muted">#{r.resolution_no} · {r.resolved_by_name} · {fmtDate(r.resolved_at)}</div>
                    <p>{r.summary}</p>
                  </div>
                ))
              )}
            </Card>
          )}
        </div>
        <Card title={t("Actions")}>
          <div className="grid gap-2.5">
            <Button href={`/staff/complaints/${c.id}/status`} disabled={!actions.length} variant={actions.includes("startProgress") ? "primary" : "secondary"}>
              {t("Update status")}
            </Button>
            {canNote ? (
              <Button variant="secondary" href={`/staff/complaints/${c.id}/notes`}>
                {t("Add note")}
              </Button>
            ) : (
              <Button variant="secondary" disabled>
                {t("Add note")}
              </Button>
            )}
            {actions.includes("resolve") ? (
              <Button variant="success" href={`/staff/complaints/${c.id}/resolve`}>
                {t("Record resolution")}
              </Button>
            ) : (
              <Button disabled>{t("Record resolution")}</Button>
            )}
            <p className="text-[12px] text-muted">{t("Only actions valid for the current status are enabled.")}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
