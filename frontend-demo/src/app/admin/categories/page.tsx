"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, ErrorState, Field, inputCls, Modal, PageHeader, Select, TableSkeleton, cx, useToast } from "@/components/ui";

type Form = { id?: string; name_en: string; name_ar: string; default_department_id: string | null; is_active: boolean };

/** ADM-08 Category Management */
export default function CategoriesPage() {
  const { t, nm, fmtNum } = useI18n();
  const toast = useToast();
  const list = useQuery(() => api.categories.list(), []);
  const deps = useQuery(() => api.lookups.departments(true), []);
  const [form, setForm] = useState<Form | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const save = async (f: Form | null = form, key = "save") => {
    if (!f) return;
    setBusy(key);
    setErrs({});
    try {
      await api.categories.save(f);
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
        title={t("Category Management")}
        subtitle="ADM-08"
        actions={
          <Button onClick={() => { setErrs({}); setForm({ name_en: "", name_ar: "", default_department_id: null, is_active: true }); }}>
            <Plus className="h-4 w-4" /> {t("New category")}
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
                  <th className="px-3 py-2 text-start">{t("Default department")}</th>
                  <th className="px-3 py-2 text-start">{t("Complaints")}</th>
                  <th className="px-3 py-2 text-start">{t("Status")}</th>
                  <th className="px-3 py-2 text-start">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((c) => {
                  const f: Form = { id: c.id, name_en: c.name_en, name_ar: c.name_ar, default_department_id: c.default_department_id, is_active: c.is_active };
                  return (
                    <tr key={c.id} className="border-b border-border/70">
                      <td className="px-3 py-2 font-semibold">{c.name_en}</td>
                      <td className="px-3 py-2" dir="rtl">{c.name_ar}</td>
                      <td className="px-3 py-2">{c.department_en ? nm({ name_en: c.department_en, name_ar: c.department_ar }) : "—"}</td>
                      <td className="px-3 py-2">{fmtNum(c.complaintCount)}</td>
                      <td className="px-3 py-2">
                        <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-bold", c.is_active ? "bg-[#E6F5EC] text-[#1E6B3D]" : "bg-[#EEF0F3] text-muted")}>{c.is_active ? t("Active") : t("Inactive")}</span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => { setErrs({}); setForm(f); }}>
                            {t("Edit")}
                          </Button>
                          <Button size="sm" variant={c.is_active ? "secondary" : "success"} loading={busy === c.id} onClick={() => save({ ...f, is_active: !c.is_active }, c.id)}>
                            {c.is_active ? t("Deactivate") : t("Activate")}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Banner tone="blue" className="mt-3">{t("Inactive categories are not offered for new complaints.")}</Banner>
      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? t("Edit") : t("New category")}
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
            <Field label={t("Default department")}>
              <Select value={form.default_department_id ?? ""} onChange={(e) => setForm({ ...form, default_department_id: e.target.value || null })}>
                <option value="">—</option>
                {deps.data?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {nm(d)}
                  </option>
                ))}
              </Select>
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
