"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, ErrorState, Field, inputCls, PageHeader, StatusBadge, useToast } from "@/components/ui";
import { BackLink, DetailSkeleton } from "@/components/complaints";
import { NotesList } from "@/components/NotesList";

/** STF-06 Internal Progress Notes */
export default function InternalNotes() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const toast = useToast();
  const d = useQuery(() => api.complaints.get(id), [id]);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (d.error) return <ErrorState error={d.error} onRetry={d.reload} />;
  if (d.loading || !d.data) return <DetailSkeleton />;
  const c = d.data;
  const closed = c.status === "CLOSED" || c.status === "REJECTED";

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(undefined);
    try {
      await api.complaints.addNote(c.id, text);
      setText("");
      toast.success(t("Note added"));
      d.refetch();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErr(e.fieldErrors.text);
      else toast.error(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href={`/staff/complaints/${c.id}`} label={t("Back")} />
      <PageHeader title={t("Internal Progress Notes")} subtitle={<>STF-06 · <span className="ltr-nums">{c.complaint_no}</span> - {c.title}</>} badge={<StatusBadge status={c.status} />} />
      <Banner tone="yellow" className="mb-4">
        {t("INTERNAL — visible to staff and admins only, never to the student.")}
      </Banner>
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Card title={t("Add note")}>
          <form onSubmit={add} className="space-y-3">
            <Field label={t("Internal notes")} required error={err} counter={`${text.length} / 2000`}>
              <textarea rows={6} maxLength={2000} disabled={closed} className={inputCls(err)} placeholder={t("Write an internal note…")} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
            <Button type="submit" loading={busy} disabled={closed}>
              {t("Add note")}
            </Button>
          </form>
        </Card>
        <Card title={`${t("Internal notes")} (${c.notes.length})`}>
          <NotesList notes={c.notes} />
        </Card>
      </div>
    </>
  );
}
