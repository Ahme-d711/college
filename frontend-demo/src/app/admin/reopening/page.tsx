"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, EmptyState, ErrorState, Field, inputCls, Modal, PageHeader, Pagination, StatusBadge, SubmitterName, Tabs, TableSkeleton, cx, useToast } from "@/components/ui";

type Decision = { id: string; approve: boolean; complaintNo: string };

/** ADM-09 Reopening Requests */
export default function ReopeningRequests() {
  const { t, fmtDate, nm } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED" | "">("PENDING");
  const [page, setPage] = useState(1);
  const list = useQuery(() => api.reopening.list(status, page), [status, page]);
  const [dec, setDec] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  const decide = async () => {
    if (!dec) return;
    setBusy(true);
    setErr(undefined);
    try {
      const r = await api.reopening.decide(dec.id, dec.approve, reason);
      toast.success(dec.approve ? t("Reopening approved") : t("Reopening rejected"));
      setDec(null);
      setReason("");
      if (dec.approve) router.push(`/admin/complaints/${r.complaintId}/assign`);
      else list.refetch();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(e.fieldErrors.reason);
      else toast.error(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={t("Reopening Requests")} subtitle="ADM-09" />
      <Tabs
        active={status || "ALL"}
        onChange={(id) => {
          setStatus(id === "ALL" ? "" : (id as "PENDING"));
          setPage(1);
        }}
        tabs={[
          { id: "PENDING", label: t("Pending") },
          { id: "APPROVED", label: t("Approved") },
          { id: "REJECTED", label: t("Rejected") },
          { id: "ALL", label: t("All") },
        ]}
      />
      {list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : !list.data ? (
        <Card>
          <TableSkeleton />
        </Card>
      ) : !list.data.items.length ? (
        <Card>
          <EmptyState text={t("No pending reopening requests.")} />
        </Card>
      ) : (
        <div className={cx("space-y-3", list.loading && "opacity-50")}>
          {list.data.items.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/complaints/${r.complaint_id}`} className="ltr-nums font-bold text-primary hover:underline">
                      {r.complaint.complaint_no}
                    </Link>
                    <span className="font-semibold">{r.complaint.title}</span>
                    <StatusBadge status={r.complaint.status} />
                  </div>
                  <div className="text-[12px] text-muted">
                    {t("Requested")}: {fmtDate(r.requested_at)} · {t("Submitter")}: <SubmitterName name={r.submitter} masked={r.complaint.submitter_masked} /> · {nm({ name_en: r.complaint.category_en, name_ar: r.complaint.category_ar })}
                  </div>
                  <div className="rounded-md bg-[#FFF5EE] p-3">
                    <div className="text-[11px] font-bold text-[#E0662A]">{t("Student's reason")}</div>
                    <p>{r.reason}</p>
                  </div>
                  {r.last_resolution && (
                    <div className="rounded-md bg-[#F6F8FB] p-3">
                      <div className="text-[11px] font-bold text-muted">
                        {t("Latest resolution")} · {fmtDate(r.resolved_at)}
                      </div>
                      <p>{r.last_resolution}</p>
                    </div>
                  )}
                  {r.status !== "PENDING" && (
                    <Banner tone={r.status === "APPROVED" ? "green" : "red"}>
                      <b>{t(r.status === "APPROVED" ? "Approved" : "Rejected")}</b> · {t("Decided by")} {r.decided_by_name} · {fmtDate(r.decided_at)}
                      {r.decision_reason && <div>{r.decision_reason}</div>}
                    </Banner>
                  )}
                </div>
                {r.status === "PENDING" && (
                  <div className="flex shrink-0 gap-2 lg:w-44 lg:flex-col">
                    <Button variant="success" className="flex-1 lg:flex-none" onClick={() => { setErr(undefined); setReason(""); setDec({ id: r.id, approve: true, complaintNo: r.complaint.complaint_no }); }}>
                      {t("Approve")}
                    </Button>
                    <Button variant="danger" className="flex-1 lg:flex-none" onClick={() => { setErr(undefined); setReason(""); setDec({ id: r.id, approve: false, complaintNo: r.complaint.complaint_no }); }}>
                      {t("Reject")}
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
          <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
        </div>
      )}

      <Modal
        open={!!dec}
        onClose={() => setDec(null)}
        tone={dec?.approve ? undefined : "danger"}
        title={`${dec?.approve ? t("Approve reopening") : t("Reject reopening")} · ${dec?.complaintNo ?? ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDec(null)}>
              {t("Cancel")}
            </Button>
            <Button variant={dec?.approve ? "success" : "danger"} loading={busy} onClick={decide}>
              {dec?.approve ? t("Approve") : t("Reject")}
            </Button>
          </>
        }
      >
        <p className="mb-3 text-[12.5px] text-muted">{dec?.approve ? t("The complaint returns to Under Review and must be assigned again.") + " (T-13)" : t("The complaint stays Closed. A reason is mandatory and is sent to the student.") + " (T-14)"}</p>
        <Field label={dec?.approve ? t("Decision note (optional)") : t("Rejection reason")} required={!dec?.approve} error={err} counter={`${reason.length} / 1000`}>
          <textarea rows={4} className={inputCls(err)} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </Modal>
    </>
  );
}
