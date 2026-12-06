"use client";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Field, inputCls, Modal, useToast } from "./ui";

/** SUP-01 Change Password (supporting dialog) */
export function ChangePasswordModal({ open, onClose, forced }: { open: boolean; onClose: () => void; forced?: boolean }) {
  const { t } = useI18n();
  const toast = useToast();
  const { refresh } = useAuth();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrs({});
    try {
      await api.auth.changePassword(f.current, f.next, f.confirm);
      toast.success(t("Password changed successfully"));
      setF({ current: "", next: "", confirm: "" });
      await refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) setErrs(err.fieldErrors);
      else toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={forced ? () => {} : onClose} title={`${t("Change password")} · SUP-01`}>
      <form onSubmit={submit} className="space-y-3">
        {forced && <Banner tone="yellow">{t("You must change your temporary password before continuing.")}</Banner>}
        <Field label={t("Current password")} required error={errs.current}>
          <input type="password" autoComplete="current-password" className={inputCls(errs.current)} value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />
        </Field>
        <Field label={t("New password")} required error={errs.next} hint={t("At least 8 characters, letters and digits.")}>
          <input type="password" autoComplete="new-password" className={inputCls(errs.next)} value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
        </Field>
        <Field label={t("Confirm new password")} required error={errs.confirm}>
          <input type="password" autoComplete="new-password" className={inputCls(errs.confirm)} value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          {!forced && (
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("Cancel")}
            </Button>
          )}
          <Button type="submit" loading={busy}>
            {t("Save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
