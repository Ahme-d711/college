"use client";
import { FilePlus2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button, PageHeader } from "@/components/ui";
import { ComplaintList } from "@/components/complaints";

/** STU-04 My Complaints */
export default function MyComplaints() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader
        title={t("My Complaints")}
        subtitle="STU-04"
        actions={
          <Button href="/student/submit">
            <FilePlus2 className="h-4 w-4" /> {t("New complaint")}
          </Button>
        }
      />
      <ComplaintList basePath="/student/complaints" />
    </>
  );
}
