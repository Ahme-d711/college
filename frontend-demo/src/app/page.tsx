"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeOff, GraduationCap, Languages, ShieldCheck, Activity, UserCog, Wrench } from "lucide-react";
import { ApiError } from "@/lib/api";
import { HOME, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { DEMO_PASSWORD } from "@/lib/mock/seed";
import { Button, Field, inputCls, cx, Banner } from "@/components/ui";
import { FooterStatus, LangSwitch } from "@/components/AppShell";

type Portal = "student" | "staff" | "admin";

const DEMO: Record<Portal, { id: string; label: string }> = {
  student: { id: "20231045", label: "Login as Student" },
  staff: { id: "STF-1001", label: "Login as Staff" },
  admin: { id: "ADM-0001", label: "Login as Admin" },
};

function LoginInner() {
  const { t } = useI18n();
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<Portal>((params.get("role") as Portal) || "student");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace(params.get("next") || HOME[user.role]);
  }, [user, loading, router, params]);

  const doLogin = async (id: string, pw: string, portal: Portal, key: string) => {
    setBusy(key);
    setErrs({});
    setError(null);
    try {
      const u = await login(id, pw, portal === "student" ? "student" : "staff");
      router.replace(params.get("next")?.startsWith(HOME[u.role]) ? params.get("next")! : HOME[u.role]);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrs(e.fieldErrors);
      else setError((e as Error).message);
      setBusy(null);
    }
  };

  const screenId = tab === "student" ? "STU-01" : tab === "staff" ? "STF-01" : "ADM-01";

  return (
    <div className="flex min-h-screen flex-col">
      <div className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
        {/* Hero */}
        <section className="relative hidden overflow-hidden bg-primary p-12 text-white lg:flex lg:flex-col">
          <div className="absolute -end-24 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-2xl" />
          <div className="absolute -bottom-32 -start-16 h-96 w-96 rounded-full bg-[#2F6FDE]/25 blur-3xl" />
          <div className="relative flex items-center gap-3 text-2xl font-bold">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-base">CC</span> CollegeCare
          </div>
          <div className="relative my-auto max-w-lg">
            <h1 className="text-4xl font-bold leading-tight">{t("Submit, track and resolve campus issues — transparently.")}</h1>
            <p className="mt-3 text-white/75">{t("College Complaints & Issue Management System")}</p>
            <div className="mt-10 grid gap-4">
              {[
                [EyeOff, t("Anonymous option"), t("Your identity is hidden from staff.")],
                [Activity, t("Live status tracking"), t("8 statuses with a full audit trail.")],
                [Languages, t("Bilingual & mobile"), t("Arabic and English on any device.")],
              ].map(([Icon, a, b], i) => {
                const I = Icon as typeof EyeOff;
                return (
                  <div key={i} className="flex items-start gap-3 rounded-lg bg-white/5 p-3 backdrop-blur">
                    <I className="mt-0.5 h-5 w-5 text-[#7FD6D9]" />
                    <div>
                      <div className="font-semibold">{a as string}</div>
                      <div className="text-[12px] text-white/70">{b as string}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Login card */}
        <section className="flex flex-col items-center justify-center px-4 py-8 sm:px-8">
          <div className="mb-6 flex w-full max-w-md items-center justify-between">
            <div className="flex items-center gap-2 text-xl font-bold text-primary lg:invisible">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-sm text-white">CC</span> CollegeCare
            </div>
            <LangSwitch />
          </div>
          <div className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-[#EEF2F8] p-1">
              {(["student", "staff", "admin"] as Portal[]).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setTab(p);
                    setErrs({});
                    setError(null);
                  }}
                  className={cx("rounded-md py-1.5 text-[12.5px] font-bold transition", tab === p ? "bg-white text-primary shadow-sm" : "text-muted hover:text-primary")}
                >
                  {t(p === "student" ? "Student" : p === "staff" ? "Staff" : "Admin")}
                </button>
              ))}
            </div>
            <h2 className="text-[20px] font-bold text-primary">{tab === "student" ? t("Student Login") : t("Staff / Admin Login")}</h2>
            <p className="mb-4 text-[11px] text-muted">{screenId}</p>
            {error && (
              <Banner tone="red" className="mb-3">
                {error}
              </Banner>
            )}
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                doLogin(loginId, password, tab, "form");
              }}
            >
              <Field label={tab === "student" ? t("University ID") : t("Staff ID")} required error={errs.loginId}>
                <input className={cx(inputCls(errs.loginId), "ltr-nums")} placeholder={tab === "student" ? "e.g. 20231045" : tab === "staff" ? "e.g. STF-1001" : "e.g. ADM-0001"} value={loginId} onChange={(e) => setLoginId(e.target.value)} autoComplete="username" />
              </Field>
              <Field label={t("Password")} required error={errs.password}>
                <input type="password" className={inputCls(errs.password)} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </Field>
              <Button type="submit" className="w-full" loading={busy === "form"}>
                {t("Sign in")}
              </Button>
              <p className="text-center text-[11px] text-muted">{t("Forgot your password? Contact the IT help desk.")}</p>
            </form>

            <div className="mt-6 border-t border-border pt-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">{t("Quick demo access")}</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {(["student", "staff", "admin"] as Portal[]).map((p) => {
                  const Icon = p === "student" ? GraduationCap : p === "staff" ? Wrench : UserCog;
                  return (
                    <Button key={p} variant="secondary" size="sm" loading={busy === p} onClick={() => doLogin(DEMO[p].id, DEMO_PASSWORD, p, p)}>
                      <Icon className="h-4 w-4" /> {t(DEMO[p].label)}
                    </Button>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center gap-1 text-[11px] text-muted">
                <ShieldCheck className="h-3.5 w-3.5" /> {t("Demo accounts use the password")} <code className="rounded bg-[#EEF2F8] px-1 ltr-nums">{DEMO_PASSWORD}</code>
              </p>
            </div>
          </div>
        </section>
      </div>
      <FooterStatus />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
