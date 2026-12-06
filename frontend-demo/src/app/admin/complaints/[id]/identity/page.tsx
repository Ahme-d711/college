"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, DL, ErrorState, Field, inputCls, Modal, PageHeader, useToast, cx } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";
import { AuditTable } from "@/components/AuditTable";

/** ADM-12 Restricted Anonymous Identity Access */
export default function IdentityAccess() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const audit = useQuery(() => api.audit.list({ eventType: "ANON_IDENTITY_ACCESS" }), []);
  const [just, setJust] = useState("");
  const [ack, setAck] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [identity, setIdentity] = useState<{ full_name: string; login_id: string } | null>(null);
  const [denied, setDenied] = useState<string | null>(null);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const hasPerm = !!user?.permissions.includes("VIEW_ANONYMOUS_IDENTITY");

  const reveal = async () => {
    setBusy(true);
    setErr(undefined);
    try {
      const r = await api.identity.reveal(c.id, just);
      setIdentity(r);
      toast.success(t("Identity revealed — audit record written"));
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(e.fieldErrors.justification);
      else {
        setDenied((e as Error).message);
        toast.error(e);
      }
    } finally {
      setBusy(false);
      setConfirm(false);
      audit.refetch();
    }
  };

  return (
    <>
      <BackLink href={`/admin/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Restricted: anonymous submitter identity")} subtitle="ADM-12" />
      <Banner tone="red" className="mb-5 border-2">
        <b>{t("RESTRICTED ACCESS - Every attempt is recorded in the audit log (who, which complaint, when, outcome, reason).")}</b>
        <br />
        {hasPerm ? t("You can see this screen because you hold the permission VIEW_ANONYMOUS_IDENTITY.") : t("You do NOT hold VIEW_ANONYMOUS_IDENTITY. Any attempt will be denied and logged.")}
      </Banner>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card>
          <p className="mb-3 font-bold">
            {t("Complaint")}: <span className="ltr-nums">{c.complaint_no}</span> - {c.title}
          </p>
          {!c.is_anonymous ? (
            <Banner tone="yellow">{t("No results")}</Banner>
          ) : (
            <div className="space-y-3">
              <Field label={t("Justification (required, at least 10 characters)")} required error={err} counter={`${just.length} / 1000`}>
                <textarea rows={4} maxLength={1000} disabled={!!identity} className={inputCls(err)} placeholder={t("Why do you need to see this identity?")} value={just} onChange={(e) => setJust(e.target.value)} />
              </Field>
              <label className="flex items-center gap-2 text-[13px]">
                <input type="checkbox" checked={ack} disabled={!!identity} onChange={(e) => setAck(e.target.checked)} /> {t("I understand this access is logged and may be reviewed")}
              </label>
              {denied && <Banner tone="red">{denied}</Banner>}
              <div className="flex gap-2">
                <Button variant="danger" disabled={!ack || !!identity} onClick={() => setConfirm(true)}>
                  <ShieldAlert className="h-4 w-4" /> {t("Show identity")}
                </Button>
                <Button variant="secondary" onClick={() => router.push(`/admin/complaints/${c.id}`)}>
                  {t("Cancel")}
                </Button>
              </div>
            </div>
          )}
        </Card>
        <Card title={t("Identity (shown after confirmation)")} className={cx(identity && "border-danger")}>
          <DL
            items={[
              [t("Name"), identity ? <b key="n" className="text-danger">{identity.full_name}</b> : <span key="n" className="text-muted">{t("(hidden)")}</span>],
              [t("University ID"), identity ? <b key="i" className="ltr-nums text-danger">{identity.login_id}</b> : <span key="i" className="text-muted">{t("(hidden)")}</span>],
            ]}
          />
          <p className="mt-5 text-[12px] text-muted">{t("One complaint at a time.")}</p>
          <p className="text-[12px] text-danger">{t("Without permission: access denied, no data returned, attempt logged.")}</p>
        </Card>
      </div>
      <Card title={t("Recent identity-access audit records")} className="mt-5">
        <AuditTable q={audit} compact />
      </Card>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t("Confirm identity access")}
        tone="danger"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="danger" loading={busy} onClick={reveal}>
              {t("Show identity")}
            </Button>
          </>
        }
      >
        <p>{t("This will reveal the submitter of this complaint and write an audit record with your name and justification. Continue?")}</p>
      </Modal>
    </>
  );
}
