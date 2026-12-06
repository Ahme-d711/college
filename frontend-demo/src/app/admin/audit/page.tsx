"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { api } from "@/lib/api";
import { downloadCsv, useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { AuditLog } from "@/lib/types";
import { Button, Card, PageHeader, Select } from "@/components/ui";
import { AuditTable } from "@/components/AuditTable";

/** Audit log (supports ADM-12 / FR-68: every identity access is visible) */
export default function AuditPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [ev, setEv] = useState<AuditLog["event_type"] | "">("");
  const q = useQuery(() => api.audit.list({ page, eventType: ev }), [page, ev]);
  const exportCsv = async () => {
    const all = await api.audit.list({ page: 1, pageSize: 100000, eventType: ev });
    downloadCsv("audit-log.csv", [["Time", "Event", "Actor", "Complaint", "Outcome", "Justification", "Details", "IP"], ...all.items.map((a) => [a.created_at, a.event_type, a.actor_name, a.complaint_no, a.outcome, a.justification, a.details, a.ip_address])]);
  };
  return (
    <>
      <PageHeader
        title={t("Audit Log")}
        subtitle="FR-68 · append-only"
        actions={
          <>
            <Select value={ev} onChange={(e) => { setEv(e.target.value as AuditLog["event_type"] | ""); setPage(1); }} className="w-56">
              <option value="">{t("Event")}: {t("All")}</option>
              {["ANON_IDENTITY_ACCESS", "PERMISSION_GRANTED", "PERMISSION_REVOKED", "LOGIN_SUCCESS", "LOGIN_FAILURE"].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </Select>
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="h-4 w-4" /> {t("Export CSV")}
            </Button>
          </>
        }
      />
      <Card>
        <AuditTable q={q} onPage={setPage} />
      </Card>
    </>
  );
}
