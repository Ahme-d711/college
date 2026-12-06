"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { allowedActions } from "@/lib/workflow";
import { Banner, Button, Card, DL, ErrorState, Field, inputCls, Modal, PageHeader, StatusBadge, SubmitterName, Tabs, useToast } from "@/components/ui";
import { AttachmentGallery, BackLink, DetailSkeleton, HistoryTimeline } from "@/components/complaints";
import { NotesList } from "@/components/NotesList";

/** ADM-04 Complaint Details (Admin) */
export default function AdminComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const { t, nm, fmtDate } = useI18n();
  const toast = useToast();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [tab, setTab] = useState("overview");
  const [modal, setModal] = useState<null | "reject" | "close">(null);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState<string | null>(null);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const actions = allowedActions(c.status, "ADMIN");
  const pending = c.reopenings.find((r) => r.status === "PENDING");

  const run = async (key: string, fn: () => Promise<unknown>, msg: string) => {
    setBusy(key);
    setErr(undefined);
    try {
      await fn();
      toast.success(msg);
      setModal(null);
      setText("");
      d.refetch();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(Object.values(e.fieldErrors)[0]);
      else toast.error(e);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <BackLink href="/admin/complaints" label={t("All Complaints")} />
      <PageHeader title={<><span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} subtitle="ADM-04" badge={<StatusBadge status={c.status} className="text-[12px]" />} />
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: t("Overview") },
          { id: "history", label: t("History"), count: c.history.length },
          { id: "assignments", label: t("Assignments"), count: c.assignments.length },
          { id: "notes", label: t("Internal notes"), count: c.notes.length },
          { id: "resolutions", label: t("Resolutions"), count: c.resolutions.length },
          { id: "reopening", label: t("Reopening"), count: c.reopenings.length },
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          {tab === "overview" && (
            <Card>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <DL
                  items={[
                    [t("Category"), nm({ name_en: c.category_en, name_ar: c.category_ar })],
                    [t("Location"), c.location],
                    [t("Submitted"), fmtDate(c.submitted_at)],
                    [t("Department"), c.department_en ? nm({ name_en: c.department_en, name_ar: c.department_ar }) : <span key="d" className="text-muted">{t("Not assigned yet")}</span>],
                    [t("Submitter"), <SubmitterName key="s" name={c.submitter_name} masked={c.submitter_masked} />],
                  ]}
                />
                {c.is_anonymous && (
                  <Button variant="secondary" href={`/admin/complaints/${c.id}/identity`}>
                    <ShieldAlert className="h-4 w-4" /> {t("View identity (requires permission)")}
                  </Button>
                )}
              </div>
              <p className="mt-4 whitespace-pre-line text-[13.5px]">{c.description}</p>
              <div className="mt-4">
                <AttachmentGallery items={c.attachments} />
              </div>
              {c.feedback && (
                <div className="mt-4 rounded-md bg-[#F6F8FB] p-3 text-[12.5px]">
                  <b>{t("Feedback")}:</b> {"★".repeat(c.feedback.rating)}
                  {"☆".repeat(5 - c.feedback.rating)} {c.feedback.comment && `— “${c.feedback.comment}”`}
                </div>
              )}
            </Card>
          )}
          {tab === "history" && (
            <Card>
              <HistoryTimeline items={c.history} />
            </Card>
          )}
          {tab === "assignments" && (
            <Card>
              {c.assignments.length === 0 ? (
                <p className="text-muted">{t("Not assigned yet")}</p>
              ) : (
                <ul className="space-y-2">
                  {[...c.assignments].reverse().map((a) => (
                    <li key={a.id} className="rounded-md border border-border px-3 py-2">
                      <div className="flex items-center gap-2 font-semibold">
                        {nm({ name_en: a.department_en, name_ar: a.department_ar })}
                        {a.is_current && <span className="rounded bg-[#2F6FDE] px-1.5 text-[10px] text-white">current</span>}
                      </div>
                      <div className="text-[11px] text-muted">
                        {a.assigned_by_name} · {fmtDate(a.assigned_at)}
                      </div>
                      {a.reason && <p className="text-[12.5px]">{a.reason}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
          {tab === "notes" && (
            <Card>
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
                    <div className="text-[11px] font-bold text-muted">
                      #{r.resolution_no} · {r.resolved_by_name} · {fmtDate(r.resolved_at)}
                    </div>
                    <p>{r.summary}</p>
                  </div>
                ))
              )}
            </Card>
          )}
          {tab === "reopening" && (
            <Card>
              {c.reopenings.length === 0 ? (
                <p className="text-muted">—</p>
              ) : (
                c.reopenings.map((r) => (
                  <div key={r.id} className="mb-3 rounded-md border border-border p-3">
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span>{fmtDate(r.requested_at)}</span>
                      <span className="font-bold">{t(r.status === "PENDING" ? "Pending" : r.status === "APPROVED" ? "Approved" : "Rejected")}</span>
                    </div>
                    <p className="mt-1">{r.reason}</p>
                    {r.decision_reason && (
                      <p className="mt-1 text-[12px] text-muted">
                        {t("Decided by")} {r.decided_by_name}: {r.decision_reason}
                      </p>
                    )}
                  </div>
                ))
              )}
            </Card>
          )}
        </div>
        <Card title={t("Actions")}>
          <div className="grid gap-2.5">
            <Button disabled={!actions.includes("startReview")} loading={busy === "review"} onClick={() => run("review", () => api.complaints.startReview(c.id), t("Review started"))}>
              {t("Start review")}
            </Button>
            <Button variant="secondary" href={`/admin/complaints/${c.id}/assign`} disabled={!actions.includes("assign") && !actions.includes("reassign")}>
              {actions.includes("reassign") ? t("Reassign") : t("Assign to department")}
            </Button>
            <Button variant="danger" disabled={!actions.includes("reject")} onClick={() => setModal("reject")}>
              {t("Reject (reason required)")}
            </Button>
            <Button variant="success" disabled={!actions.includes("close")} onClick={() => setModal("close")}>
              {t("Close complaint")}
            </Button>
            {pending && (
              <Button variant="secondary" href="/admin/reopening">
                {t("Reopening Requests")} ({t("Pending")})
              </Button>
            )}
            <p className="text-[12px] text-muted">{t("Only actions valid for the current status are enabled.")}</p>
          </div>
        </Card>
      </div>

      <Modal
        open={modal === "reject"}
        onClose={() => setModal(null)}
        title={t("Reject complaint")}
        tone="danger"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {t("Cancel")}
            </Button>
            <Button variant="danger" loading={busy === "reject"} onClick={() => run("reject", () => api.complaints.reject(c.id, text), t("Complaint rejected"))}>
              {t("Reject")}
            </Button>
          </>
        }
      >
        <Field label={t("Rejection reason")} required error={err} counter={`${text.length} / 1000`}>
          <textarea rows={4} className={inputCls(err)} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </Modal>
      <Modal
        open={modal === "close"}
        onClose={() => setModal(null)}
        title={t("Close complaint")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {t("Cancel")}
            </Button>
            <Button variant="success" loading={busy === "close"} onClick={() => run("close", () => api.complaints.close(c.id, text), t("Complaint closed"))}>
              {t("Confirm")}
            </Button>
          </>
        }
      >
        <Field label={t("Closure note (optional)")}>
          <textarea rows={3} className={inputCls()} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </Modal>
    </>
  );
}
