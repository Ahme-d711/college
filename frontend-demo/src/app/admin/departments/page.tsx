"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, ErrorState, Field, inputCls, Modal, PageHeader, TableSkeleton, cx, useToast } from "@/components/ui";

/** ADM-07 Department Management */
export default function DepartmentsPage() {
  const { t, fmtNum } = useI18n();
  const toast = useToast();
  const list = useQuery(() => api.departments.list(), []);
  const [form, setForm] = useState<null | { id?: string; name_en: string; name_ar: string; is_active: boolean }>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const save = async (f = form, key = "save") => {
    if (!f) return;
    setBusy(key);
    setErrs({});
    try {
      await api.departments.save(f);
      toast.success(t("Saved"));
      setForm(null);
      list.refetch();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrs(e.fieldErrors);
      else toast.error(e);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader
        title={t("Department Management")}
        subtitle="ADM-07"
        actions={
          <Button onClick={() => { setErrs({}); setForm({ name_en: "", name_ar: "", is_active: true }); }}>
            <Plus className="h-4 w-4" /> {t("New department")}
          </Button>
        }
      />
      <Card>
        {list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <TableSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="zebra w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="bg-[#E8EDF5] text-primary">
                  <th className="px-3 py-2 text-start">{t("English name")}</th>
                  <th className="px-3 py-2 text-start">{t("Arabic name")}</th>
                  <th className="px-3 py-2 text-start">{t("Staff members")}</th>
                  <th className="px-3 py-2 text-start">{t("Open complaints ")}</th>
                  <th className="px-3 py-2 text-start">{t("Status")}</th>
                  <th className="px-3 py-2 text-start">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((d) => (
                  <tr key={d.id} className="border-b border-border/70">
                    <td className="px-3 py-2 font-semibold">{d.name_en}</td>
                    <td className="px-3 py-2" dir="rtl">{d.name_ar}</td>
                    <td className="px-3 py-2">{fmtNum(d.staffCount)}</td>
                    <td className="px-3 py-2">{fmtNum(d.openCount)}</td>
                    <td className="px-3 py-2">
                      <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-bold", d.is_active ? "bg-[#E6F5EC] text-[#1E6B3D]" : "bg-[#EEF0F3] text-muted")}>{d.is_active ? t("Active") : t("Inactive")}</span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => { setErrs({}); setForm({ id: d.id, name_en: d.name_en, name_ar: d.name_ar, is_active: d.is_active }); }}>
                          {t("Edit")}
                        </Button>
                        <Button size="sm" variant={d.is_active ? "secondary" : "success"} loading={busy === d.id} onClick={() => save({ id: d.id, name_en: d.name_en, name_ar: d.name_ar, is_active: !d.is_active }, d.id)}>
                          {d.is_active ? t("Deactivate") : t("Activate")}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Banner tone="blue" className="mt-3">{t("Inactive departments receive no assignments.")}</Banner>
      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? t("Edit") : t("New department")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>{t("Cancel")}</Button>
            <Button loading={busy === "save"} onClick={() => save()}>{t("Save")}</Button>
          </>
        }
      >
        {form && (
          <div className="space-y-3">
            <Field label={t("English name")} required error={errs.name_en}>
              <input dir="ltr" className={inputCls(errs.name_en)} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
            </Field>
            <Field label={t("Arabic name")} required error={errs.name_ar}>
              <input dir="rtl" className={inputCls(errs.name_ar)} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} />
            </Field>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> {t("Active")}
            </label>
          </div>
        )}
      </Modal>
    </>
  );
}
