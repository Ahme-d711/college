"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import type { Status } from "@/lib/types";
import { PageHeader } from "@/components/ui";
import { ComplaintList } from "@/components/complaints";

function Inner() {
  const { t } = useI18n();
  const params = useSearchParams();
  const status = (params.get("status") as Status) || "";
  return (
    <>
      <PageHeader title={t("All Complaints")} subtitle="ADM-03" />
      <ComplaintList key={status} basePath="/admin/complaints" showDepartment showSubmitter adminFilters exportable initialStatus={status} />
    </>
  );
}

/** ADM-03 All Complaints */
export default function AllComplaints() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
