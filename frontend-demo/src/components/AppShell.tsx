"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Bell,
  ClipboardList,
  FilePlus2,
  FolderTree,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquareText,
  RotateCcw,
  ScrollText,
  Building2,
  Users,
  X,
  Tags,
} from "lucide-react";
import { api } from "@/lib/api";
import { HOME, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { RoleName } from "@/lib/types";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { cx, Modal, Button, useToast } from "./ui";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean };

const NAV: Record<RoleName, NavItem[]> = {
  STUDENT: [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/student/submit", label: "Submit Complaint", icon: FilePlus2 },
    { href: "/student/complaints", label: "My Complaints", icon: ClipboardList },
    { href: "/student/notifications", label: "Notifications", icon: Bell },
  ],
  DEPARTMENT_STAFF: [
    { href: "/staff", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/staff/complaints", label: "Assigned Complaints", icon: ListChecks },
    { href: "/staff/notifications", label: "Notifications", icon: Bell },
  ],
  ADMIN: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/complaints", label: "All Complaints", icon: ClipboardList },
    { href: "/admin/reopening", label: "Reopening Requests", icon: RotateCcw },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/departments", label: "Departments", icon: Building2 },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/reports", label: "Reports", icon: BarChart3 },
    { href: "/admin/feedback", label: "Feedback", icon: MessageSquareText },
    { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
    { href: "/admin/notifications", label: "Notifications", icon: Bell },
  ],
};

const ROLE_LABEL: Record<RoleName, string> = { STUDENT: "Student", DEPARTMENT_STAFF: "Staff", ADMIN: "Admin" };

export function LangSwitch({ light }: { light?: boolean }) {
  const { lang, setLang } = useI18n();
  const { user } = useAuth();
  const sw = (l: "en" | "ar") => {
    setLang(l);
    if (user) api.auth.setLanguage(l).catch(() => {});
  };
  return (
    <div className={cx("flex items-center rounded-full border px-1 py-0.5 text-[12px] font-bold", light ? "border-white/70 text-white" : "border-primary text-primary")}>
      <button onClick={() => sw("en")} className={cx("rounded-full px-2 py-0.5", lang === "en" && (light ? "bg-white text-primary" : "bg-primary text-white"))}>
        EN
      </button>
      <button onClick={() => sw("ar")} className={cx("rounded-full px-2 py-0.5", lang === "ar" && (light ? "bg-white text-primary" : "bg-primary text-white"))}>
        عربي
      </button>
    </div>
  );
}

export function FooterStatus() {
  const { t } = useI18n();
  const toast = useToast();
  const [latency, setLatency] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const ping = () => api.system.health().then((h) => setLatency(h.latencyMs)).catch(() => {});
    ping();
    const id = setInterval(ping, 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[#EDF1F7] px-4 py-2 text-[11px] text-muted">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-white px-2.5 py-0.5 font-semibold text-[#1E6B3D]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        <span className="ltr-nums">Connected: API v1 · PostgreSQL{latency !== null && ` · ${latency} ms`}</span>
      </span>
      <span className="flex items-center gap-3">
        <span>© 2026 CollegeCare · v1.0.0</span>
        <button onClick={() => setConfirm(true)} className="opacity-40 transition hover:opacity-100" title={t("Reset demo data")}>
          {t("Reset demo data")}
        </button>
      </span>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t("Reset demo data")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t("Cancel")}
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={async () => {
                setBusy(true);
                await api.system.reset();
                toast.success(t("Demo data was reset"));
                setTimeout(() => window.location.reload(), 400);
              }}
            >
              {t("Confirm")}
            </Button>
          </>
        }
      >
        <p>{t("Reset all demo data to the original seed? All changes will be lost.")}</p>
      </Modal>
    </footer>
  );
}

export function AppShell({ role, children }: { role: RoleName; children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [unread, setUnread] = useState(0);
  const [pwOpen, setPwOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(HOME[user.role]);
  }, [user, loading, role, router, pathname]);

  const loadUnread = useCallback(() => {
    if (!user) return;
    api.notifications.unreadCount().then(setUnread).catch(() => {});
  }, [user]);

  useEffect(() => {
    loadUnread();
    const id = setInterval(loadUnread, 20000);
    const h = () => loadUnread();
    window.addEventListener("cc:bell", h);
    return () => {
      clearInterval(id);
      window.removeEventListener("cc:bell", h);
    };
  }, [loadUnread, pathname]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDrawer(false), [pathname]);

  if (loading || !user || user.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <span className="text-[12px]">{t("Loading")}…</span>
        </div>
      </div>
    );
  }

  const nav = NAV[role];
  const base = HOME[role];
  const isActive = (n: NavItem) => (n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(n.href + "/"));

  const doLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const navList = (compact: boolean) => (
    <nav className="flex flex-col gap-1 p-2.5">
      {nav.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          title={t(n.label)}
          className={cx(
            "flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] transition",
            isActive(n) ? "bg-[#E3EAF6] font-bold text-primary" : "text-text hover:bg-[#F0F3F8]",
            compact && "lg:justify-start justify-center"
          )}
        >
          <n.icon className="h-[18px] w-[18px] shrink-0" />
          <span className={cx(compact && "hidden lg:inline")}>{t(n.label)}</span>
          {n.label === "Notifications" && unread > 0 && (
            <span className={cx("ms-auto rounded-full bg-[#E0662A] px-1.5 text-[10px] font-bold text-white", compact && "hidden lg:inline")}>{unread}</span>
          )}
        </Link>
      ))}
      <div className="my-2 border-t border-border" />
      <button onClick={() => setPwOpen(true)} title={t("Change password")} className={cx("flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] text-text hover:bg-[#F0F3F8]", compact && "justify-center lg:justify-start")}>
        <KeyRound className="h-[18px] w-[18px]" />
        <span className={cx(compact && "hidden lg:inline")}>{t("Change password")}</span>
      </button>
      <button onClick={doLogout} title={t("Log out")} className={cx("flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] text-danger hover:bg-[#FDECEA]", compact && "justify-center lg:justify-start")}>
        <LogOut className="h-[18px] w-[18px] rtl:rotate-180" />
        <span className={cx(compact && "hidden lg:inline")}>{t("Log out")}</span>
      </button>
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-primary px-3 text-white shadow md:px-5">
        <button className="rounded p-1.5 hover:bg-white/10 md:hidden" onClick={() => setDrawer(true)} aria-label="Menu">
          <Menu className="h-5 w-5" />
        </button>
        <Link href={base} className="flex items-center gap-2 text-[19px] font-bold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-[13px]">CC</span>
          <span className="hidden sm:inline">CollegeCare</span>
        </Link>
        <div className="ms-auto flex items-center gap-2 sm:gap-4">
          <Link href={`${base}/notifications`} className="relative rounded-full p-2 hover:bg-white/10" aria-label={t("Notifications")}>
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -top-0.5 end-0 grid min-w-[18px] place-items-center rounded-full bg-[#E0662A] px-1 text-[10px] font-bold leading-[18px]">{unread > 99 ? "99+" : unread}</span>
            )}
          </Link>
          <div className="hidden text-end leading-tight sm:block">
            <div className="text-[13px] font-semibold">{user.full_name}</div>
            <div className="text-[11px] text-white/70">
              {t(ROLE_LABEL[role])} · <span className="ltr-nums">{user.login_id}</span>
            </div>
          </div>
          <LangSwitch light />
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar: icons on tablet, full on desktop */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-16 shrink-0 overflow-y-auto border-e border-border bg-white md:block lg:w-[220px]">{navList(true)}</aside>

        {/* Mobile drawer */}
        {drawer && (
          <div className="fixed inset-0 z-40 md:hidden" onClick={() => setDrawer(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <aside className="absolute inset-y-0 start-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex h-14 items-center justify-between bg-primary px-4 text-white">
                <span className="font-bold">CollegeCare</span>
                <button onClick={() => setDrawer(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="border-b border-border px-4 py-3">
                <div className="font-semibold">{user.full_name}</div>
                <div className="text-[11px] text-muted">
                  {t(ROLE_LABEL[role])} · <span className="ltr-nums">{user.login_id}</span>
                </div>
              </div>
              {navList(false)}
            </aside>
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="mx-auto w-full max-w-[1200px] flex-1 px-3 py-5 sm:px-5 md:px-8 md:py-7">{children}</div>
          <FooterStatus />
        </main>
      </div>
      <ChangePasswordModal open={pwOpen || user.must_change_password} forced={user.must_change_password} onClose={() => setPwOpen(false)} />
    </div>
  );
}
