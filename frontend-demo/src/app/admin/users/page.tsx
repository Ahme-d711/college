"use client";
import { useEffect, useState } from "react";
import { KeyRound, Search, ShieldCheck, ShieldOff, UserPlus } from "lucide-react";
import { api, ApiError, type UserRow } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { RoleName } from "@/lib/types";
import { Banner, Button, Card, EmptyState, ErrorState, Field, inputCls, Modal, PageHeader, Pagination, Select, TableSkeleton, cx, useToast } from "@/components/ui";

/** ADM-06 User Management */
export default function UsersPage() {
  const { t, nm, fmtDate } = useI18n();
  const toast = useToast();
  const { user: me } = useAuth();
  const [filters, setFilters] = useState<{ page: number; q: string; role: RoleName | ""; status: "" | "ACTIVE" | "INACTIVE" }>({ page: 1, q: "", role: "", status: "" });
  const [search, setSearch] = useState("");
  const list = useQuery(() => api.users.list(filters), [JSON.stringify(filters)]);
  const deps = useQuery(() => api.lookups.departments(true), []);
  const [form, setForm] = useState<null | { id?: string; login_id: string; full_name: string; role: RoleName; department_id: string }>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [temp, setTemp] = useState<{ login: string; pw: string } | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setFilters((f) => (f.q === search ? f : { ...f, q: search, page: 1 })), 300);
    return () => clearTimeout(id);
  }, [search]);

  const canManagePerms = !!me?.permissions.includes("MANAGE_PERMISSIONS");

  const save = async () => {
    if (!form) return;
    setBusy("save");
    setErrs({});
    try {
      if (form.id) {
        await api.users.update(form.id, { full_name: form.full_name, department_id: form.role === "DEPARTMENT_STAFF" ? form.department_id : undefined });
        toast.success(t("Saved"));
      } else {
        const r = await api.users.create({ login_id: form.login_id, full_name: form.full_name, role: form.role, department_id: form.department_id || null });
        setTemp({ login: form.login_id.toUpperCase(), pw: r.temporaryPassword });
        toast.success(t("User created"));
      }
      setForm(null);
      list.refetch();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrs(e.fieldErrors);
      else toast.error(e);
    } finally {
      setBusy(null);
    }
  };

  const act = async (key: string, fn: () => Promise<unknown>, msg: string) => {
    setBusy(key);
    try {
      await fn();
      toast.success(msg);
      list.refetch();
    } catch (e) {
      toast.error(e);
      list.refetch();
    } finally {
      setBusy(null);
    }
  };

  const roleLabel = (r: RoleName) => t(r);

  return (
    <>
      <PageHeader
        title={t("User Management")}
        subtitle="ADM-06"
        actions={
          <Button onClick={() => { setErrs({}); setForm({ login_id: "", full_name: "", role: "STUDENT", department_id: "" }); }}>
            <UserPlus className="h-4 w-4" /> {t("New user")}
          </Button>
        }
      />
      <Card bodyClass="p-3 sm:p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted" />
            <input className={cx(inputCls(), "h-9 ps-9")} placeholder={`${t("Search")}…`} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value as RoleName | "", page: 1 })}>
            <option value="">{t("Role")}: {t("All")}</option>
            {(["STUDENT", "DEPARTMENT_STAFF", "ADMIN"] as RoleName[]).map((r) => (
              <option key={r} value={r}>
                {roleLabel(r)}
              </option>
            ))}
          </Select>
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value as "" | "ACTIVE", page: 1 })}>
            <option value="">{t("Status")}: {t("All")}</option>
            <option value="ACTIVE">{t("Active")}</option>
            <option value="INACTIVE">{t("Inactive")}</option>
          </Select>
        </div>
        {list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <TableSkeleton />
        ) : !list.data.items.length ? (
          <EmptyState text={t("No results")} />
        ) : (
          <div className={cx(list.loading && "opacity-50")}>
            <div className="overflow-x-auto">
              <table className="zebra w-full min-w-[860px] text-[13px]">
                <thead>
                  <tr className="bg-[#E8EDF5] text-primary">
                    <th className="px-3 py-2 text-start">{t("Full name")}</th>
                    <th className="px-3 py-2 text-start">{t("Login ID")}</th>
                    <th className="px-3 py-2 text-start">{t("Role")}</th>
                    <th className="px-3 py-2 text-start">{t("Department")}</th>
                    <th className="px-3 py-2 text-start">{t("Status")}</th>
                    <th className="px-3 py-2 text-start">{t("Last login")}</th>
                    <th className="px-3 py-2 text-start">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((u: UserRow) => {
                    const hasId = u.permissions.includes("VIEW_ANONYMOUS_IDENTITY");
                    return (
                      <tr key={u.id} className="border-b border-border/70">
                        <td className="px-3 py-2">
                          <div className="font-semibold">{u.full_name}</div>
                          <div className="flex flex-wrap gap-1">
                            {u.permissions.map((p) => (
                              <span key={p} className="rounded bg-[#FDECEA] px-1 text-[9.5px] font-bold text-danger">
                                {p}
                              </span>
                            ))}
                            {u.must_change_password && <span className="rounded bg-warning-bg px-1 text-[9.5px] font-bold text-warning-text">MUST_CHANGE_PASSWORD</span>}
                          </div>
                        </td>
                        <td className="ltr-nums px-3 py-2">{u.login_id}</td>
                        <td className="px-3 py-2">{roleLabel(u.role)}</td>
                        <td className="px-3 py-2">{u.department_en ? nm({ name_en: u.department_en, name_ar: u.department_ar }) : "—"}</td>
                        <td className="px-3 py-2">
                          <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-bold", u.status === "ACTIVE" ? "bg-[#E6F5EC] text-[#1E6B3D]" : "bg-[#EEF0F3] text-muted")}>{t(u.status)}</span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-muted">{fmtDate(u.last_login_at)}</td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            <Button size="sm" variant="ghost" onClick={() => { setErrs({}); setForm({ id: u.id, login_id: u.login_id, full_name: u.full_name, role: u.role, department_id: u.department_id ?? "" }); }}>
                              {t("Edit")}
                            </Button>
                            <Button size="sm" variant={u.status === "ACTIVE" ? "secondary" : "success"} loading={busy === `st-${u.id}`} onClick={() => act(`st-${u.id}`, () => api.users.update(u.id, { status: u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" }), t("Saved"))}>
                              {u.status === "ACTIVE" ? t("Deactivate") : t("Activate")}
                            </Button>
                            <Button size="sm" variant="ghost" title={t("Reset password")} loading={busy === `pw-${u.id}`} onClick={() => act(`pw-${u.id}`, async () => { const r = await api.users.resetPassword(u.id); setTemp({ login: u.login_id, pw: r.temporaryPassword }); }, t("Saved"))}>
                              <KeyRound className="h-4 w-4" />
                            </Button>
                            {u.role === "ADMIN" && (
                              <Button
                                size="sm"
                                variant={hasId ? "danger" : "secondary"}
                                title={canManagePerms ? "" : "MANAGE_PERMISSIONS required"}
                                loading={busy === `perm-${u.id}`}
                                onClick={() => act(`perm-${u.id}`, () => api.users.setPermission(u.id, "VIEW_ANONYMOUS_IDENTITY", !hasId), t("Saved"))}
                              >
                                {hasId ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                                {hasId ? t("Revoke identity access") : t("Grant identity access")}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={(p) => setFilters({ ...filters, page: p })} />
          </div>
        )}
      </Card>
      {!canManagePerms && <Banner tone="yellow" className="mt-3">Only an Admin holding MANAGE_PERMISSIONS can grant or revoke VIEW_ANONYMOUS_IDENTITY (FR-65). Attempts are audited.</Banner>}

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? t("Edit") : t("New user")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              {t("Cancel")}
            </Button>
            <Button loading={busy === "save"} onClick={save}>
              {t("Save")}
            </Button>
          </>
        }
      >
        {form && (
          <div className="space-y-3">
            <Field label={t("Role")} required>
              <Select value={form.role} disabled={!!form.id} onChange={(e) => setForm({ ...form, role: e.target.value as RoleName })}>
                <option value="STUDENT">{t("STUDENT")}</option>
                <option value="DEPARTMENT_STAFF">{t("DEPARTMENT_STAFF")}</option>
                <option value="ADMIN">{t("ADMIN")}</option>
              </Select>
            </Field>
            <Field label={form.role === "STUDENT" ? t("University ID") : t("Staff ID")} required error={errs.login_id}>
              <input className={cx(inputCls(errs.login_id), "ltr-nums")} disabled={!!form.id} placeholder={form.role === "STUDENT" ? "20250001" : form.role === "ADMIN" ? "ADM-0003" : "STF-1006"} value={form.login_id} onChange={(e) => setForm({ ...form, login_id: e.target.value })} />
            </Field>
            <Field label={t("Full name")} required error={errs.full_name}>
              <input className={inputCls(errs.full_name)} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </Field>
            {form.role === "DEPARTMENT_STAFF" && (
              <Field label={t("Department")} required error={errs.department_id}>
                <Select error={errs.department_id} value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })}>
                  <option value="">—</option>
                  {deps.data?.map((d) => (
                    <option key={d.id} value={d.id}>
                      {nm(d)}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        )}
      </Modal>
      <Modal open={!!temp} onClose={() => setTemp(null)} title={t("Temporary password")}>
        <div className="space-y-2 text-center">
          <p className="ltr-nums text-muted">{temp?.login}</p>
          <p className="ltr-nums rounded bg-[#EEF2F8] py-2 font-mono text-xl font-bold text-primary">{temp?.pw}</p>
          <p className="text-[12px] text-muted">{t("Share it with the user securely. They must change it at first login.")}</p>
        </div>
      </Modal>
    </>
  );
}
