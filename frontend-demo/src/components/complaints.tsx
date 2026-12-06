"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Download, ImageIcon, Paperclip, Search } from "lucide-react";
import { api, type ComplaintQuery } from "@/lib/api";
import { downloadCsv, useQuery } from "@/lib/hooks";
import { useI18n, statusLabelEn } from "@/lib/i18n";
import { STATUSES, type ComplaintView, type HistoryView, type Attachment, type Status } from "@/lib/types";
import { STATUS_COLORS } from "@/lib/workflow";
import { Button, Card, EmptyState, ErrorState, Modal, Pagination, Select, StatusBadge, SubmitterName, TableSkeleton, cx, inputCls, useToast, PageHeader, Skeleton } from "./ui";

/* ---------------------------------------------------------------- list */

export function ComplaintList({
  basePath,
  showDepartment,
  showSubmitter,
  adminFilters,
  initialStatus = "",
  exportable,
}: {
  basePath: string;
  showDepartment?: boolean;
  showSubmitter?: boolean;
  adminFilters?: boolean;
  initialStatus?: Status | "";
  exportable?: boolean;
}) {
  const { t, st, nm, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [q, setQ] = useState<ComplaintQuery>({ page: 1, status: initialStatus, sort: "submitted_at", order: "desc", q: "" });
  const [search, setSearch] = useState("");
  const cats = useQuery(() => api.lookups.categories(false), []);
  const deps = useQuery(() => api.lookups.departments(false), []);
  const list = useQuery(() => api.complaints.list(q), [JSON.stringify(q)]);

  // debounce search
  useEffect(() => {
    const id = setTimeout(() => setQ((p) => (p.q === search ? p : { ...p, q: search, page: 1 })), 350);
    return () => clearTimeout(id);
  }, [search]);

  const set = (patch: Partial<ComplaintQuery>) => setQ((p) => ({ ...p, ...patch, page: patch.page ?? 1 }));
  const sortValue = `${q.sort}:${q.order}`;
  const hasFilters = !!(q.status || q.categoryId || q.departmentId || q.anonymous || q.q);

  const exportCsv = async () => {
    try {
      const all = await api.complaints.list({ ...q, page: 1, pageSize: 10000 });
      downloadCsv(`complaints-${new Date().toISOString().slice(0, 10)}.csv`, [
        ["Number", "Title", "Category", "Department", "Status", "Submitter", "Anonymous", "Location", "Submitted", "Last update"],
        ...all.items.map((c) => [c.complaint_no, c.title, c.category_en, c.department_en ?? "", statusLabelEn[c.status], c.submitter_masked ? "Anonymous" : c.submitter_name, c.is_anonymous ? "Yes" : "No", c.location, c.submitted_at, c.updated_at]),
      ]);
      toast.success(`CSV: ${all.total} ${t("results")}`);
    } catch (e) {
      toast.error(e);
    }
  };

  return (
    <Card bodyClass="p-3 sm:p-4">
      <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(4,1fr)_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted" />
          <input className={cx(inputCls(), "h-9 ps-9")} placeholder={t("Search by number, title, location…")} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={q.status} onChange={(e) => set({ status: e.target.value as Status | "" })} aria-label={t("Status")}>
          <option value="">{t("Status")}: {t("All")}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {st(s)}
            </option>
          ))}
        </Select>
        <Select value={q.categoryId ?? ""} onChange={(e) => set({ categoryId: e.target.value })} aria-label={t("Category")}>
          <option value="">{t("Category")}: {t("All")}</option>
          {cats.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {nm(c)}
            </option>
          ))}
        </Select>
        {adminFilters ? (
          <>
            <Select value={q.departmentId ?? ""} onChange={(e) => set({ departmentId: e.target.value })} aria-label={t("Department")}>
              <option value="">{t("Department")}: {t("All")}</option>
              {deps.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {nm(d)}
                </option>
              ))}
            </Select>
            <Select value={q.anonymous ?? ""} onChange={(e) => set({ anonymous: e.target.value as ComplaintQuery["anonymous"] })} aria-label={t("Anonymity")}>
              <option value="">{t("Anonymity")}: {t("All")}</option>
              <option value="yes">{t("Anonymous only")}</option>
              <option value="no">{t("Named only")}</option>
            </Select>
          </>
        ) : (
          <div className="hidden lg:block lg:col-span-2" />
        )}
        <Select
          value={sortValue}
          onChange={(e) => {
            const [sort, order] = e.target.value.split(":");
            set({ sort: sort as ComplaintQuery["sort"], order: order as "asc" | "desc" });
          }}
          aria-label={t("Sort")}
        >
          <option value="submitted_at:desc">{t("Newest")}</option>
          <option value="submitted_at:asc">{t("Oldest")}</option>
          <option value="updated_at:desc">{t("Recently updated")}</option>
          <option value="status:asc">{t("Status")}</option>
        </Select>
      </div>
      {(hasFilters || exportable) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {hasFilters ? (
            <button
              className="text-[12px] font-semibold text-primary underline-offset-2 hover:underline"
              onClick={() => {
                setSearch("");
                setQ({ page: 1, status: "", sort: "submitted_at", order: "desc", q: "" });
              }}
            >
              {t("Clear filters")}
            </button>
          ) : (
            <span />
          )}
          {exportable && (
            <Button size="sm" variant="secondary" onClick={exportCsv}>
              <Download className="h-4 w-4" /> {t("Export CSV")}
            </Button>
          )}
        </div>
      )}

      {list.loading && !list.data ? (
        <TableSkeleton />
      ) : list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : !list.data || list.data.items.length === 0 ? (
        <EmptyState
          text={hasFilters ? t("No complaints match your filters.") : basePath.startsWith("/student") ? t("You have not submitted any complaints yet.") : t("No results")}
          action={basePath.startsWith("/student") && !hasFilters ? <Button href="/student/submit">{t("Submit your first complaint")}</Button> : undefined}
        />
      ) : (
        <div className={cx("transition-opacity", list.loading && "opacity-50")}>
          {/* desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="zebra w-full text-[13px]">
              <thead>
                <tr className="bg-[#E8EDF5] text-start text-primary">
                  <th className="px-3 py-2.5 text-start font-bold">{t("Number")}</th>
                  <th className="px-3 py-2.5 text-start font-bold">{t("Title")}</th>
                  <th className="px-3 py-2.5 text-start font-bold">{t("Category")}</th>
                  {showDepartment && <th className="px-3 py-2.5 text-start font-bold">{t("Department")}</th>}
                  <th className="px-3 py-2.5 text-start font-bold">{t("Status")}</th>
                  {showSubmitter && <th className="px-3 py-2.5 text-start font-bold">{t("Submitter")}</th>}
                  <th className="px-3 py-2.5 text-start font-bold">{t("Last update")}</th>
                </tr>
              </thead>
              <tbody>
                {list.data.items.map((c) => (
                  <tr key={c.id} onClick={() => router.push(`${basePath}/${c.id}`)} className="cursor-pointer border-b border-border/70 hover:bg-[#EEF3FA]">
                    <td className="px-3 py-2.5 font-semibold text-primary">
                      <Link href={`${basePath}/${c.id}`} className="ltr-nums hover:underline" onClick={(e) => e.stopPropagation()}>
                        {c.complaint_no}
                      </Link>
                    </td>
                    <td className="max-w-[280px] px-3 py-2.5">
                      <div className="truncate">{c.title}</div>
                      {c.attachment_count > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-muted">
                          <Paperclip className="h-3 w-3" /> {c.attachment_count}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">{nm({ name_en: c.category_en, name_ar: c.category_ar })}</td>
                    {showDepartment && <td className="px-3 py-2.5">{c.department_en ? nm({ name_en: c.department_en, name_ar: c.department_ar }) : <span className="text-muted">—</span>}</td>}
                    <td className="px-3 py-2.5">
                      <StatusBadge status={c.status} />
                    </td>
                    {showSubmitter && (
                      <td className="px-3 py-2.5">
                        <SubmitterName name={c.submitter_name} masked={c.submitter_masked} />
                      </td>
                    )}
                    <td className="whitespace-nowrap px-3 py-2.5 text-muted">{fmtDate(c.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* mobile cards */}
          <div className="space-y-2 md:hidden">
            {list.data.items.map((c) => (
              <ComplaintCard key={c.id} c={c} href={`${basePath}/${c.id}`} showSubmitter={showSubmitter} />
            ))}
          </div>
          <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={(p) => setQ((x) => ({ ...x, page: p }))} />
        </div>
      )}
    </Card>
  );
}

export function ComplaintCard({ c, href, showSubmitter }: { c: ComplaintView; href: string; showSubmitter?: boolean }) {
  const { nm, fmtDate } = useI18n();
  return (
    <Link href={href} className="block rounded-lg border border-border bg-white p-3 transition hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <span className="ltr-nums text-[12px] font-bold text-primary">{c.complaint_no}</span>
        <StatusBadge status={c.status} />
      </div>
      <div className="mt-1 font-semibold">{c.title}</div>
      <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-muted">
        <span>{nm({ name_en: c.category_en, name_ar: c.category_ar })}</span>
        <span>{fmtDate(c.updated_at)}</span>
        {showSubmitter && <SubmitterName name={c.submitter_name} masked={c.submitter_masked} />}
      </div>
    </Link>
  );
}

/* ---------------------------------------------------------------- history */

export function HistoryTimeline({ items }: { items: HistoryView[] }) {
  const { st, fmtDate, t } = useI18n();
  return (
    <ol className="relative ms-2 border-s-2 border-border">
      {items.map((h) => (
        <li key={h.id} className="mb-5 ms-5">
          <span className="absolute -start-[9px] mt-1 h-4 w-4 rounded-full border-2 border-white" style={{ background: STATUS_COLORS[h.new_status] }} />
          <div className="flex flex-wrap items-center gap-2">
            {h.previous_status && (
              <>
                <StatusBadge status={h.previous_status} className="opacity-60" />
                <span className="text-muted rtl:rotate-180">→</span>
              </>
            )}
            <StatusBadge status={h.new_status} />
            <span className="rounded bg-[#EEF2F8] px-1.5 text-[10px] font-bold text-muted">{h.transition}</span>
          </div>
          <div className="mt-1 text-[12px] text-muted">
            {fmtDate(h.changed_at)} · {h.actor_name === "Anonymous" || h.actor_name === "مجهول" ? <span className="font-bold text-[#8A5A00]">{t("Anonymous")}</span> : h.actor_name}
          </div>
          {h.details && <p className="mt-1 text-[13px]">{h.details}</p>}
          <span className="sr-only">{st(h.new_status)}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------- attachments */

export function AttachmentGallery({ items }: { items: Attachment[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<Attachment | null>(null);
  if (!items.length)
    return (
      <p className="flex items-center gap-1.5 text-[12px] text-muted">
        <ImageIcon className="h-4 w-4" /> {t("No attachments")}
      </p>
    );
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {items.map((a, i) => (
          <button key={a.id} onClick={() => setOpen(a)} className="group overflow-hidden rounded-md border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.url} alt={`attachment ${i + 1}`} className="h-24 w-36 object-cover transition group-hover:scale-105" />
            <div className="bg-[#F6F8FB] px-2 py-0.5 text-start text-[10px] text-muted ltr-nums">
              {a.mime_type.split("/")[1].toUpperCase()} · {(a.size_bytes / 1024 / 1024).toFixed(1)} MB
            </div>
          </button>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={t("Attachments")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {open && <img src={open.url} alt="" className="w-full rounded" />}
      </Modal>
    </>
  );
}

/* ---------------------------------------------------------------- notifications */

export function NotificationsPage({ basePath }: { basePath: string }) {
  const { t, lang, fmtDate } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const list = useQuery(() => api.notifications.list({ page, unreadOnly }), [page, unreadOnly]);

  const open = async (id: string, complaintId: string | null, read: boolean) => {
    if (!read) {
      api.notifications.markRead(id).then(() => window.dispatchEvent(new Event("cc:bell"))).catch(() => {});
    }
    if (complaintId) router.push(`${basePath}/complaints/${complaintId}`);
    else list.refetch();
  };

  return (
    <>
      <PageHeader
        title={t("Notifications")}
        subtitle={basePath === "/student" ? "STU-07" : undefined}
        actions={
          <>
            <label className="flex items-center gap-1.5 text-[12px]">
              <input type="checkbox" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} /> {t("Unread only")}
            </label>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                try {
                  await api.notifications.markAllRead();
                  window.dispatchEvent(new Event("cc:bell"));
                  list.refetch();
                } catch (e) {
                  toast.error(e);
                }
              }}
            >
              <CheckCheck className="h-4 w-4" /> {t("Mark all as read")}
            </Button>
          </>
        }
      />
      <Card bodyClass="p-0">
        {list.loading && !list.data ? (
          <div className="p-4">
            <TableSkeleton cols={2} />
          </div>
        ) : list.error ? (
          <div className="p-4">
            <ErrorState error={list.error} onRetry={list.reload} />
          </div>
        ) : !list.data?.items.length ? (
          <EmptyState text={t("No notifications yet")} />
        ) : (
          <>
            <ul className="divide-y divide-border">
              {list.data.items.map((n) => (
                <li key={n.id}>
                  <button onClick={() => open(n.id, n.complaint_id, n.is_read)} className={cx("flex w-full items-start gap-3 px-4 py-3 text-start transition hover:bg-[#EEF3FA]", !n.is_read && "bg-[#FFF8EE]")}>
                    <span className={cx("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-[#E0662A]")} />
                    <span className="flex-1">
                      <span className={cx("block text-[13px]", !n.is_read && "font-bold")}>{lang === "ar" ? n.message_ar : n.message_en}</span>
                      <span className="text-[11px] text-muted">{fmtDate(n.created_at)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-4 pb-3">
              <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
            </div>
          </>
        )}
      </Card>
    </>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline">
      <span className="rtl:rotate-180">←</span> {label}
    </Link>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-2/3" />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-72" />
        <Skeleton className="h-56" />
      </div>
    </div>
  );
}
