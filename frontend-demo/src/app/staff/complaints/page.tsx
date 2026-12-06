"use client";
import { useI18n } from "@/lib/i18n";
import { PageHeader } from "@/components/ui";
import { ComplaintList } from "@/components/complaints";

/** STF-03 Assigned Complaints */
export default function AssignedComplaints() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t("Assigned Complaints")} subtitle="STF-03" />
      <ComplaintList basePath="/staff/complaints" showSubmitter />
    </>
  );
}
