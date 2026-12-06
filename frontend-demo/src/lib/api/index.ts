import { loadDB, nextId, resetDB, saveDB } from "../mock/db";
import type {
  AuditLog,
  Category,
  Complaint,
  ComplaintDetail,
  ComplaintView,
  DB,
  Department,
  Notification,
  Page,
  PermissionCode,
  RoleName,
  SessionUser,
  Status,
  User,
} from "../types";
import { STATUSES } from "../types";
import { findTransition, REOPEN_WINDOW_DAYS, type TransitionAction } from "../workflow";
import { ApiError, getToken, m, request, setToken } from "./client";

export { ApiError } from "./client";

const ROLE_BY_ID: Record<number, RoleName> = { 1: "STUDENT", 2: "DEPARTMENT_STAFF", 3: "ADMIN" };
const ROLE_ID: Record<RoleName, number> = { STUDENT: 1, DEPARTMENT_STAFF: 2, ADMIN: 3 };
const DAY = 24 * 3600 * 1000;
const now = () => new Date().toISOString();

const STATUS_TXT: Record<Status, [string, string]> = {
  SUBMITTED: ["Submitted", "مُقدَّمة"],
  UNDER_REVIEW: ["Under Review", "قيد المراجعة"],
  ASSIGNED: ["Assigned", "مُسنَدة"],
  IN_PROGRESS: ["In Progress", "قيد التنفيذ"],
  RESOLVED: ["Resolved", "تم الحل"],
  CLOSED: ["Closed", "مغلقة"],
  REJECTED: ["Rejected", "مرفوضة"],
  REOPENING_REQUESTED: ["Reopening Requested", "طلب إعادة فتح"],
};

/* ------------------------------------------------------------------ helpers */

function perms(db: DB, userId: string): PermissionCode[] {
  return db.userPermissions.filter((p) => p.user_id === userId && !p.revoked_at).map((p) => p.permission_code);
}

function toSession(db: DB, u: User): SessionUser {
  return {
    id: u.id,
    login_id: u.login_id,
    full_name: u.full_name,
    role: ROLE_BY_ID[u.role_id],
    department_id: u.department_id,
    permissions: perms(db, u.id),
    must_change_password: u.must_change_password,
  };
}

function requireUser(db: DB, ...roles: RoleName[]): User {
  const tok = getToken();
  const u = tok && db.users.find((x) => x.id === tok.userId);
  if (!u || u.status !== "ACTIVE") throw new ApiError(401, "UNAUTHENTICATED", m("Your session has expired. Please log in again.", "انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى."));
  if (roles.length && !roles.includes(ROLE_BY_ID[u.role_id]))
    throw new ApiError(403, "FORBIDDEN", m("You do not have access to this operation.", "ليس لديك صلاحية لهذه العملية."));
  return u;
}

function notFound(): never {
  throw new ApiError(404, "NOT_FOUND", m("The requested record was not found.", "السجل المطلوب غير موجود."));
}

function validation(fieldErrors: Record<string, string>): never {
  throw new ApiError(422, "VALIDATION_ERROR", m("Please correct the highlighted fields.", "يرجى تصحيح الحقول المحددة."), fieldErrors);
}

function currentDept(db: DB, complaintId: string) {
  return db.assignments.find((a) => a.complaint_id === complaintId && a.is_current)?.department_id ?? null;
}

function canAccess(db: DB, u: User, c: Complaint) {
  const role = ROLE_BY_ID[u.role_id];
  if (role === "ADMIN") return true;
  if (role === "STUDENT") return c.student_id === u.id;
  return !!u.department_id && currentDept(db, c.id) === u.department_id;
}

function toView(db: DB, c: Complaint, viewer: User): ComplaintView {
  const cat = db.categories.find((x) => x.id === c.category_id);
  const depId = currentDept(db, c.id);
  const dep = depId ? db.departments.find((d) => d.id === depId) : null;
  const masked = c.is_anonymous && viewer.id !== c.student_id;
  const student = db.users.find((u) => u.id === c.student_id);
  return {
    ...c,
    student_id: masked ? "" : c.student_id,
    category_en: cat?.name_en ?? "-",
    category_ar: cat?.name_ar ?? "-",
    department_id: depId,
    department_en: dep?.name_en ?? null,
    department_ar: dep?.name_ar ?? null,
    submitter_name: masked ? null : student?.full_name ?? null,
    submitter_masked: masked,
    attachment_count: db.attachments.filter((a) => a.complaint_id === c.id).length,
  };
}

function userName(db: DB, id: string | null) {
  return db.users.find((u) => u.id === id)?.full_name ?? "System";
}

function notify(db: DB, userId: string, complaintId: string | null, type: string, en: string, ar: string) {
  db.notifications.push({
    id: nextId(db, "n"),
    user_id: userId,
    complaint_id: complaintId,
    type,
    message_en: en,
    message_ar: ar,
    is_read: false,
    created_at: now(),
    read_at: null,
  });
}

function notifyAdmins(db: DB, complaintId: string, type: string, en: string, ar: string) {
  db.users.filter((u) => u.role_id === 3 && u.status === "ACTIVE").forEach((a) => notify(db, a.id, complaintId, type, en, ar));
}

function latestResolution(db: DB, complaintId: string) {
  return db.resolutions.filter((r) => r.complaint_id === complaintId).sort((a, b) => b.resolution_no - a.resolution_no)[0];
}

function reopenEligibility(db: DB, c: Complaint, viewer: User) {
  const res = latestResolution(db, c.id);
  const deadline = res ? new Date(new Date(res.resolved_at).getTime() + REOPEN_WINDOW_DAYS * DAY).toISOString() : null;
  const fail = (en: string, ar: string) => ({ eligible: false, reason: m(en, ar), deadline });
  if (viewer.id !== c.student_id) return fail("Only the submitter can request reopening.", "يمكن لمقدم الشكوى فقط طلب إعادة الفتح.");
  if (c.status !== "RESOLVED" && c.status !== "CLOSED")
    return fail("Reopening is possible only for Resolved or Closed complaints.", "إعادة الفتح متاحة فقط للشكاوى التي تم حلها أو المغلقة.");
  if (db.reopenings.some((r) => r.complaint_id === c.id && r.status === "PENDING"))
    return fail("A reopening request is already pending.", "يوجد طلب إعادة فتح قيد الانتظار بالفعل.");
  if (!res || Date.now() > new Date(deadline!).getTime())
    return fail(`The ${REOPEN_WINDOW_DAYS}-day reopening window has expired.`, `انتهت مهلة إعادة الفتح (${REOPEN_WINDOW_DAYS} يومًا).`);
  return { eligible: true, reason: null, deadline };
}

function paginate<T>(items: T[], page = 1, pageSize = 20): Page<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), totalPages);
  return { items: items.slice((p - 1) * pageSize, p * pageSize), total, page: p, pageSize, totalPages };
}

/** Central transition guard (FR-42, FR-44): validates table, role and department. */
function applyTransition(
  db: DB,
  actor: User,
  c: Complaint,
  action: TransitionAction,
  details: string | null
) {
  const tr = findTransition(c.status, action);
  if (!tr)
    throw new ApiError(409, "INVALID_TRANSITION", m(`This action is not valid for a complaint in status "${STATUS_TXT[c.status][0]}".`, `هذا الإجراء غير صالح لشكوى بحالة "${STATUS_TXT[c.status][1]}".`));
  if (tr.role !== ROLE_BY_ID[actor.role_id]) throw new ApiError(403, "FORBIDDEN", m("Your role cannot perform this transition.", "دورك لا يسمح بهذا الانتقال."));
  if (tr.role === "DEPARTMENT_STAFF" && currentDept(db, c.id) !== actor.department_id) notFound();
  const prev = c.status;
  c.status = tr.to;
  c.updated_at = now();
  db.history.push({
    id: nextId(db, "h"),
    complaint_id: c.id,
    previous_status: prev,
    new_status: tr.to,
    changed_by: actor.id,
    details,
    changed_at: now(),
    transition: tr.code,
  });
  if (actor.id !== c.student_id)
    notify(db, c.student_id, c.id, "STATUS_CHANGED", `Your complaint ${c.complaint_no} is now "${STATUS_TXT[tr.to][0]}".`, `أصبحت حالة شكواك ${c.complaint_no} "${STATUS_TXT[tr.to][1]}".`);
  return tr;
}

function getComplaint(db: DB, id: string, u: User) {
  const c = db.complaints.find((x) => x.id === id || x.complaint_no === id);
  if (!c || !canAccess(db, u, c)) notFound();
  return c;
}

const len = (s: string | undefined | null) => (s ?? "").trim().length;

/* ------------------------------------------------------------------ API */

export interface ComplaintQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: Status | "";
  categoryId?: string;
  departmentId?: string;
  anonymous?: "" | "yes" | "no";
  sort?: "submitted_at" | "updated_at" | "complaint_no" | "status" | "title";
  order?: "asc" | "desc";
}

export const api = {
  auth: {
    login: (loginId: string, password: string, portal: "student" | "staff") =>
      request("POST", "/auth/login", () => {
        const db = loadDB();
        const errs: Record<string, string> = {};
        if (!loginId.trim()) errs.loginId = m("Login ID is required.", "رقم الدخول مطلوب.");
        if (!password) errs.password = m("Password is required.", "كلمة المرور مطلوبة.");
        if (Object.keys(errs).length) validation(errs);
        const u = db.users.find((x) => x.login_id.toLowerCase() === loginId.trim().toLowerCase());
        const role = u ? ROLE_BY_ID[u.role_id] : null;
        const portalOk = u && (portal === "student" ? role === "STUDENT" : role !== "STUDENT");
        const audit = (ok: boolean, details: string | null) =>
          db.audit.unshift({ id: nextId(db, "al"), event_type: ok ? "LOGIN_SUCCESS" : "LOGIN_FAILURE", actor_user_id: u?.id ?? null, complaint_id: null, outcome: ok ? "SUCCESS" : "FAILURE", justification: null, ip_address: "10.20.1.15", details, created_at: now() });
        if (u?.locked_until && new Date(u.locked_until).getTime() > Date.now()) {
          audit(false, "Account locked");
          saveDB(db);
          throw new ApiError(423, "ACCOUNT_LOCKED", m("Account temporarily locked after 5 failed attempts. Try again in 15 minutes.", "تم قفل الحساب مؤقتًا بعد 5 محاولات فاشلة. حاول بعد 15 دقيقة."));
        }
        if (!u || !portalOk || u.password !== password) {
          if (u) {
            u.failed_login_count += 1;
            if (u.failed_login_count >= 5) u.locked_until = new Date(Date.now() + 15 * 60000).toISOString();
          }
          audit(false, "Invalid credentials");
          saveDB(db);
          // Generic message: does not reveal whether the ID exists (FR-02)
          throw new ApiError(401, "INVALID_CREDENTIALS", m("Invalid login ID or password.", "رقم الدخول أو كلمة المرور غير صحيحة."));
        }
        if (u.status !== "ACTIVE") {
          audit(false, "Inactive account");
          saveDB(db);
          throw new ApiError(403, "ACCOUNT_INACTIVE", m("This account is deactivated. Contact the administration.", "هذا الحساب معطل. تواصل مع الإدارة."));
        }
        u.failed_login_count = 0;
        u.locked_until = null;
        u.last_login_at = now();
        audit(true, null);
        saveDB(db);
        const token = `eyJhbGciOiJIUzI1NiJ9.${btoa(u.id)}.${Math.random().toString(36).slice(2)}`;
        setToken({ token, userId: u.id });
        return { token, user: toSession(db, u) };
      }),
    me: () =>
      request("GET", "/auth/me", () => {
        const db = loadDB();
        return toSession(db, requireUser(db));
      }),
    logout: () =>
      request("POST", "/auth/logout", () => {
        setToken(null);
        return { ok: true };
      }),
    changePassword: (current: string, next: string, confirm: string) =>
      request("POST", "/auth/change-password", () => {
        const db = loadDB();
        const u = requireUser(db);
        const errs: Record<string, string> = {};
        if (u.password !== current) errs.current = m("Current password is incorrect.", "كلمة المرور الحالية غير صحيحة.");
        if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next))
          errs.next = m("At least 8 characters with letters and digits.", "8 أحرف على الأقل تحتوي على حروف وأرقام.");
        else if (next === current) errs.next = m("New password must differ from the current one.", "يجب أن تختلف كلمة المرور الجديدة عن الحالية.");
        if (next !== confirm) errs.confirm = m("Passwords do not match.", "كلمتا المرور غير متطابقتين.");
        if (Object.keys(errs).length) validation(errs);
        u.password = next;
        u.must_change_password = false;
        saveDB(db);
        return { ok: true };
      }),
    setLanguage: (l: "en" | "ar") =>
      request("PATCH", "/users/me/preferences", () => {
        const db = loadDB();
        const tok = getToken();
        const u = tok && db.users.find((x) => x.id === tok.userId);
        if (u) {
          u.preferred_language = l;
          saveDB(db);
        }
        return { ok: true };
      }),
  },

  lookups: {
    categories: (activeOnly = true) =>
      request("GET", "/categories", () => {
        const db = loadDB();
        return db.categories.filter((c) => !activeOnly || c.is_active);
      }),
    departments: (activeOnly = true) =>
      request("GET", "/departments", () => {
        const db = loadDB();
        return db.departments.filter((d) => !activeOnly || d.is_active);
      }),
  },

  complaints: {
    list: (query: ComplaintQuery = {}) =>
      request("GET", `/complaints?${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString()}`, () => {
        const db = loadDB();
        const u = requireUser(db);
        let rows = db.complaints.filter((c) => canAccess(db, u, c)).map((c) => toView(db, c, u));
        const q = query.q?.trim().toLowerCase();
        if (q) rows = rows.filter((c) => [c.complaint_no, c.title, c.location, c.category_en, c.category_ar, c.submitter_name ?? ""].some((v) => v.toLowerCase().includes(q)));
        if (query.status) rows = rows.filter((c) => c.status === query.status);
        if (query.categoryId) rows = rows.filter((c) => c.category_id === query.categoryId);
        if (query.departmentId) rows = rows.filter((c) => c.department_id === query.departmentId);
        if (query.anonymous === "yes") rows = rows.filter((c) => c.is_anonymous);
        if (query.anonymous === "no") rows = rows.filter((c) => !c.is_anonymous);
        const sort = query.sort ?? "submitted_at";
        const dir = query.order === "asc" ? 1 : -1;
        rows.sort((a, b) => {
          const av = sort === "status" ? STATUSES.indexOf(a.status) : a[sort];
          const bv = sort === "status" ? STATUSES.indexOf(b.status) : b[sort];
          return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
        });
        return paginate(rows, query.page, query.pageSize ?? 20);
      }),

    get: (id: string) =>
      request("GET", `/complaints/${id}`, (): ComplaintDetail => {
        const db = loadDB();
        const u = requireUser(db);
        const c = getComplaint(db, id, u);
        const role = ROLE_BY_ID[u.role_id];
        const view = toView(db, c, u);
        const maskActor = (by: string | null) => (c.is_anonymous && by === c.student_id && u.id !== c.student_id ? (lang_ar() ? "مجهول" : "Anonymous") : userName(db, by));
        const res = latestResolution(db, c.id);
        return {
          ...view,
          attachments: db.attachments.filter((a) => a.complaint_id === c.id),
          history: db.history.filter((h) => h.complaint_id === c.id).sort((a, b) => a.changed_at.localeCompare(b.changed_at)).map((h) => ({ ...h, changed_by: role === "STUDENT" ? null : h.changed_by === c.student_id && view.submitter_masked ? null : h.changed_by, actor_name: maskActor(h.changed_by) })),
          assignments: role === "STUDENT" ? [] : db.assignments.filter((a) => a.complaint_id === c.id).map((a) => ({ ...a, department_en: db.departments.find((d) => d.id === a.department_id)?.name_en ?? "", department_ar: db.departments.find((d) => d.id === a.department_id)?.name_ar ?? "", assigned_by_name: userName(db, a.assigned_by) })),
          notes: role === "STUDENT" ? [] : db.notes.filter((n) => n.complaint_id === c.id).map((n) => ({ ...n, author_name: userName(db, n.author_id) })),
          resolutions: db.resolutions.filter((r) => r.complaint_id === c.id).map((r) => ({ ...r, resolved_by_name: role === "STUDENT" ? m("Department staff", "موظف القسم") : userName(db, r.resolved_by) })),
          reopenings: db.reopenings.filter((r) => r.complaint_id === c.id).map((r) => ({ ...r, requested_by: view.submitter_masked ? "" : r.requested_by, decided_by_name: r.decided_by ? userName(db, r.decided_by) : null })),
          feedback: res ? db.feedback.find((f) => f.resolution_id === res.id) ?? null : null,
          reopen_eligibility: reopenEligibility(db, c, u),
          can_reveal_identity: role === "ADMIN" && c.is_anonymous && perms(db, u.id).includes("VIEW_ANONYMOUS_IDENTITY"),
        };
      }),

    create: (input: { title: string; description: string; location: string; categoryId: string; anonymous: boolean; images: { dataUrl: string; type: string; size: number }[] }) =>
      request("POST", "/complaints", () => {
        const db = loadDB();
        const u = requireUser(db, "STUDENT");
        const errs: Record<string, string> = {};
        const cat = db.categories.find((c) => c.id === input.categoryId && c.is_active);
        if (!cat) errs.categoryId = m("Select an active category.", "اختر فئة نشطة.");
        if (len(input.title) < 5 || len(input.title) > 150) errs.title = m("Title must be 5-150 characters.", "يجب أن يكون العنوان بين 5 و150 حرفًا.");
        if (len(input.description) < 20 || len(input.description) > 2000) errs.description = m("Description must be 20-2000 characters.", "يجب أن يكون الوصف بين 20 و2000 حرف.");
        if (len(input.location) < 3 || len(input.location) > 200) errs.location = m("Location must be 3-200 characters.", "يجب أن يكون الموقع بين 3 و200 حرف.");
        if (input.images.length > 5) errs.images = m("At most 5 images are allowed.", "الحد الأقصى 5 صور.");
        else if (input.images.some((i) => !["image/jpeg", "image/png", "image/jpg"].includes(i.type))) errs.images = m("Only JPG, JPEG and PNG images are allowed.", "يُسمح فقط بصور JPG وJPEG وPNG.");
        else if (input.images.some((i) => i.size > 5 * 1024 * 1024)) errs.images = m("Each image must be at most 5 MB.", "يجب ألا يتجاوز حجم الصورة 5 ميجابايت.");
        if (Object.keys(errs).length) validation(errs);
        // Duplicate-submission protection (same title within 1 minute)
        const recent = db.complaints.find((c) => c.student_id === u.id && c.title.trim() === input.title.trim() && Date.now() - new Date(c.submitted_at).getTime() < 60000);
        if (recent) throw new ApiError(409, "DUPLICATE_SUBMISSION", m(`You already submitted this complaint (${recent.complaint_no}).`, `لقد قدمت هذه الشكوى بالفعل (${recent.complaint_no}).`));
        const maxNo = Math.max(...db.complaints.map((c) => Number(c.complaint_no.slice(-6))));
        const no = `CC-${new Date().getFullYear()}-${String(maxNo + 1).padStart(6, "0")}`;
        const c: Complaint = {
          id: `c-${String(maxNo + 1).padStart(6, "0")}`,
          complaint_no: no,
          title: input.title.trim(),
          description: input.description.trim(),
          location: input.location.trim(),
          category_id: input.categoryId,
          status: "SUBMITTED",
          is_anonymous: input.anonymous,
          submitted_at: now(),
          updated_at: now(),
          student_id: u.id,
        };
        db.complaints.push(c);
        input.images.forEach((img) => db.attachments.push({ id: nextId(db, "att"), complaint_id: c.id, url: img.dataUrl, mime_type: img.type === "image/png" ? "image/png" : "image/jpeg", size_bytes: img.size, uploaded_at: now() }));
        db.history.push({ id: nextId(db, "h"), complaint_id: c.id, previous_status: null, new_status: "SUBMITTED", changed_by: u.id, details: null, changed_at: now(), transition: "T-01" });
        notify(db, u.id, c.id, "COMPLAINT_SUBMITTED", `Your complaint ${no} was received.`, `تم استلام شكواك ${no}.`);
        notifyAdmins(db, c.id, "NEW_COMPLAINT", `New complaint ${no} was submitted.`, `تم تقديم شكوى جديدة ${no}.`);
        saveDB(db);
        return { id: c.id, complaint_no: no };
      }),

    startReview: (id: string) =>
      request("POST", `/complaints/${id}/review`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const c = getComplaint(db, id, u);
        applyTransition(db, u, c, "startReview", null);
        saveDB(db);
        return { status: c.status };
      }),

    reject: (id: string, reason: string) =>
      request("POST", `/complaints/${id}/reject`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const c = getComplaint(db, id, u);
        if (len(reason) < 10) validation({ reason: m("A rejection reason of at least 10 characters is required.", "سبب الرفض مطلوب (10 أحرف على الأقل).") });
        applyTransition(db, u, c, "reject", reason.trim());
        saveDB(db);
        return { status: c.status };
      }),

    assign: (id: string, departmentId: string, reason: string) =>
      request("POST", `/complaints/${id}/assignments`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const c = getComplaint(db, id, u);
        const dep = db.departments.find((d) => d.id === departmentId);
        const isReassign = c.status === "ASSIGNED" || c.status === "IN_PROGRESS";
        const errs: Record<string, string> = {};
        if (!dep || !dep.is_active) errs.departmentId = m("Select an active department.", "اختر قسمًا نشطًا.");
        else if (isReassign && currentDept(db, c.id) === departmentId) errs.departmentId = m("Choose a different department than the current one.", "اختر قسمًا مختلفًا عن القسم الحالي.");
        if (isReassign && len(reason) < 5) errs.reason = m("A reassignment reason is required.", "سبب إعادة الإسناد مطلوب.");
        if (Object.keys(errs).length) validation(errs);
        applyTransition(db, u, c, isReassign ? "reassign" : "assign", `${isReassign ? "Reassigned" : "Assigned"} to ${dep!.name_en}${reason.trim() ? ` — ${reason.trim()}` : ""}`);
        db.assignments.forEach((a) => {
          if (a.complaint_id === c.id) a.is_current = false;
        });
        db.assignments.push({ id: nextId(db, "as"), complaint_id: c.id, department_id: dep!.id, assigned_by: u.id, reason: reason.trim() || null, is_current: true, assigned_at: now() });
        db.users.filter((s) => s.role_id === 2 && s.department_id === dep!.id).forEach((s) => notify(db, s.id, c.id, "COMPLAINT_ASSIGNED", `Complaint ${c.complaint_no} was assigned to your department.`, `تم إسناد الشكوى ${c.complaint_no} إلى قسمك.`));
        saveDB(db);
        return { status: c.status };
      }),

    startProgress: (id: string, note?: string) =>
      request("POST", `/complaints/${id}/start`, () => {
        const db = loadDB();
        const u = requireUser(db, "DEPARTMENT_STAFF");
        const c = getComplaint(db, id, u);
        applyTransition(db, u, c, "startProgress", null);
        if (note?.trim()) db.notes.push({ id: nextId(db, "pn"), complaint_id: c.id, author_id: u.id, note_text: note.trim(), created_at: now() });
        saveDB(db);
        return { status: c.status };
      }),

    resolve: (id: string, summary: string) =>
      request("POST", `/complaints/${id}/resolutions`, () => {
        const db = loadDB();
        const u = requireUser(db, "DEPARTMENT_STAFF");
        const c = getComplaint(db, id, u);
        if (len(summary) < 10 || len(summary) > 2000) validation({ summary: m("Resolution summary is required (10-2000 characters).", "ملخص الحل مطلوب (10-2000 حرف).") });
        applyTransition(db, u, c, "resolve", summary.trim());
        const n = db.resolutions.filter((r) => r.complaint_id === c.id).length + 1;
        db.resolutions.push({ id: nextId(db, "r"), complaint_id: c.id, resolution_no: n, resolved_by: u.id, summary: summary.trim(), resolved_at: now() });
        saveDB(db);
        return { status: c.status };
      }),

    close: (id: string, note?: string) =>
      request("POST", `/complaints/${id}/close`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const c = getComplaint(db, id, u);
        applyTransition(db, u, c, "close", note?.trim() || null);
        saveDB(db);
        return { status: c.status };
      }),

    addNote: (id: string, text: string) =>
      request("POST", `/complaints/${id}/notes`, () => {
        const db = loadDB();
        const u = requireUser(db, "DEPARTMENT_STAFF");
        const c = getComplaint(db, id, u);
        if (len(text) < 1 || len(text) > 2000) validation({ text: m("Note must be 1-2000 characters.", "يجب أن تكون الملاحظة بين 1 و2000 حرف.") });
        if (c.status === "CLOSED" || c.status === "REJECTED") throw new ApiError(409, "COMPLAINT_FINAL", m("Notes cannot be added to a closed complaint.", "لا يمكن إضافة ملاحظات لشكوى مغلقة."));
        db.notes.push({ id: nextId(db, "pn"), complaint_id: c.id, author_id: u.id, note_text: text.trim(), created_at: now() });
        saveDB(db);
        return { ok: true };
      }),

    requestReopen: (id: string, reason: string) =>
      request("POST", `/complaints/${id}/reopening-requests`, () => {
        const db = loadDB();
        const u = requireUser(db, "STUDENT");
        const c = getComplaint(db, id, u);
        const el = reopenEligibility(db, c, u);
        if (!el.eligible) throw new ApiError(409, "NOT_ELIGIBLE", el.reason!);
        if (len(reason) < 10 || len(reason) > 1000) validation({ reason: m("Reason must be 10-1000 characters.", "يجب أن يكون السبب بين 10 و1000 حرف.") });
        applyTransition(db, u, c, "requestReopen", m("Student requested reopening", "طلب الطالب إعادة الفتح"));
        db.reopenings.push({ id: nextId(db, "ro"), complaint_id: c.id, requested_by: u.id, reason: reason.trim(), status: "PENDING", requested_at: now(), decided_by: null, decided_at: null, decision_reason: null });
        notifyAdmins(db, c.id, "REOPENING_REQUESTED", `Reopening requested for ${c.complaint_no}.`, `طلب إعادة فتح للشكوى ${c.complaint_no}.`);
        saveDB(db);
        return { status: c.status };
      }),
  },

  reopening: {
    list: (status: "" | "PENDING" | "APPROVED" | "REJECTED" = "PENDING", page = 1) =>
      request("GET", `/reopening-requests?status=${status}&page=${page}`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const rows = db.reopenings
          .filter((r) => !status || r.status === status)
          .sort((a, b) => b.requested_at.localeCompare(a.requested_at))
          .map((r) => {
            const c = db.complaints.find((x) => x.id === r.complaint_id)!;
            const v = toView(db, c, u);
            const res = latestResolution(db, c.id);
            return { ...r, requested_by: v.submitter_masked ? "" : r.requested_by, complaint: v, submitter: v.submitter_name, last_resolution: res?.summary ?? null, resolved_at: res?.resolved_at ?? null, decided_by_name: r.decided_by ? userName(db, r.decided_by) : null };
          });
        return paginate(rows, page, 20);
      }),
    decide: (requestId: string, approve: boolean, reason: string) =>
      request("POST", `/reopening-requests/${requestId}/decision`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const r = db.reopenings.find((x) => x.id === requestId);
        if (!r) notFound();
        if (r.status !== "PENDING") throw new ApiError(409, "ALREADY_DECIDED", m("This request was already decided.", "تم البت في هذا الطلب بالفعل."));
        if (!approve && len(reason) < 10) validation({ reason: m("A rejection reason of at least 10 characters is mandatory.", "سبب الرفض إلزامي (10 أحرف على الأقل).") });
        const c = db.complaints.find((x) => x.id === r.complaint_id)!;
        applyTransition(db, u, c, approve ? "approveReopen" : "rejectReopen", reason.trim() || (approve ? "Reopening approved" : null));
        r.status = approve ? "APPROVED" : "REJECTED";
        r.decided_by = u.id;
        r.decided_at = now();
        r.decision_reason = reason.trim() || null;
        if (approve) db.assignments.forEach((a) => a.complaint_id === c.id && (a.is_current = false));
        notify(db, c.student_id, c.id, "REOPENING_DECIDED", approve ? `Your reopening request for ${c.complaint_no} was approved.` : `Your reopening request for ${c.complaint_no} was rejected: ${reason.trim()}`, approve ? `تمت الموافقة على طلب إعادة فتح ${c.complaint_no}.` : `تم رفض طلب إعادة فتح ${c.complaint_no}: ${reason.trim()}`);
        saveDB(db);
        return { status: c.status, complaintId: c.id };
      }),
  },

  feedback: {
    submit: (complaintId: string, rating: number, comment: string) =>
      request("POST", `/complaints/${complaintId}/feedback`, () => {
        const db = loadDB();
        const u = requireUser(db, "STUDENT");
        const c = getComplaint(db, complaintId, u);
        if (c.status !== "RESOLVED" && c.status !== "CLOSED") throw new ApiError(409, "NOT_RESOLVED", m("Feedback is possible only after resolution.", "التقييم متاح فقط بعد الحل."));
        const res = latestResolution(db, c.id);
        if (!res) notFound();
        if (db.feedback.some((f) => f.resolution_id === res.id)) throw new ApiError(409, "ALREADY_RATED", m("You already rated this resolution.", "لقد قمت بتقييم هذا الحل بالفعل."));
        if (!(rating >= 1 && rating <= 5)) validation({ rating: m("Choose a rating from 1 to 5 stars.", "اختر تقييمًا من 1 إلى 5 نجوم.") });
        if (comment.length > 1000) validation({ comment: m("Comment is limited to 1000 characters.", "التعليق محدود بـ1000 حرف.") });
        db.feedback.push({ id: nextId(db, "f"), resolution_id: res.id, complaint_id: c.id, rating, comment: comment.trim() || null, submitted_at: now() });
        saveDB(db);
        return { ok: true };
      }),
    list: (q: { page?: number; pageSize?: number; rating?: number; departmentId?: string } = {}) =>
      request("GET", "/feedback", () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        let rows = db.feedback
          .map((f) => {
            const c = db.complaints.find((x) => x.id === f.complaint_id)!;
            return { ...f, complaint: toView(db, c, u) };
          })
          .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
        if (q.rating) rows = rows.filter((r) => r.rating === q.rating);
        if (q.departmentId) rows = rows.filter((r) => r.complaint.department_id === q.departmentId);
        const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;
        const dist = [1, 2, 3, 4, 5].map((s) => ({ stars: s, count: rows.filter((r) => r.rating === s).length }));
        return { ...paginate(rows, q.page, q.pageSize ?? 20), average: avg, distribution: dist };
      }),
  },

  notifications: {
    list: (q: { page?: number; unreadOnly?: boolean } = {}) =>
      request("GET", "/notifications", () => {
        const db = loadDB();
        const u = requireUser(db);
        const rows = db.notifications.filter((n) => n.user_id === u.id && (!q.unreadOnly || !n.is_read)).sort((a, b) => b.created_at.localeCompare(a.created_at));
        return paginate<Notification>(rows, q.page, 20);
      }),
    unreadCount: () =>
      request("GET", "/notifications/unread-count", () => {
        const db = loadDB();
        const u = requireUser(db);
        return db.notifications.filter((n) => n.user_id === u.id && !n.is_read).length;
      }),
    markRead: (id: string) =>
      request("PATCH", `/notifications/${id}`, () => {
        const db = loadDB();
        const u = requireUser(db);
        const n = db.notifications.find((x) => x.id === id && x.user_id === u.id);
        if (!n) notFound();
        n.is_read = true;
        n.read_at = now();
        saveDB(db);
        return { ok: true };
      }),
    markAllRead: () =>
      request("POST", "/notifications/read-all", () => {
        const db = loadDB();
        const u = requireUser(db);
        db.notifications.forEach((n) => {
          if (n.user_id === u.id && !n.is_read) {
            n.is_read = true;
            n.read_at = now();
          }
        });
        saveDB(db);
        return { ok: true };
      }),
  },

  dashboard: {
    student: () =>
      request("GET", "/dashboard/student", () => {
        const db = loadDB();
        const u = requireUser(db, "STUDENT");
        const mine = db.complaints.filter((c) => c.student_id === u.id);
        const open = mine.filter((c) => !["RESOLVED", "CLOSED", "REJECTED"].includes(c.status));
        return {
          total: mine.length,
          open: open.length,
          resolved: mine.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length,
          unread: db.notifications.filter((n) => n.user_id === u.id && !n.is_read).length,
          recent: mine.sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 5).map((c) => toView(db, c, u)),
        };
      }),
    staff: () =>
      request("GET", "/dashboard/staff", () => {
        const db = loadDB();
        const u = requireUser(db, "DEPARTMENT_STAFF");
        const mine = db.complaints.filter((c) => canAccess(db, u, c));
        const monthAgo = Date.now() - 30 * DAY;
        const dep = db.departments.find((d) => d.id === u.department_id);
        return {
          department_en: dep?.name_en ?? "",
          department_ar: dep?.name_ar ?? "",
          assigned: mine.filter((c) => c.status === "ASSIGNED").length,
          inProgress: mine.filter((c) => c.status === "IN_PROGRESS").length,
          resolved30: db.resolutions.filter((r) => mine.some((c) => c.id === r.complaint_id) && new Date(r.resolved_at).getTime() > monthAgo).length,
          unread: db.notifications.filter((n) => n.user_id === u.id && !n.is_read).length,
          queue: mine.filter((c) => c.status === "ASSIGNED" || c.status === "IN_PROGRESS").sort((a, b) => a.updated_at.localeCompare(b.updated_at)).slice(0, 6).map((c) => toView(db, c, u)),
        };
      }),
    admin: () =>
      request("GET", "/dashboard/admin", () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const byStatus = Object.fromEntries(STATUSES.map((s) => [s, db.complaints.filter((c) => c.status === s).length])) as Record<Status, number>;
        const since = Date.now() - 30 * DAY;
        const byCategory = db.categories
          .map((cat) => ({ id: cat.id, name_en: cat.name_en, name_ar: cat.name_ar, count: db.complaints.filter((c) => c.category_id === cat.id && new Date(c.submitted_at).getTime() > since).length }))
          .sort((a, b) => b.count - a.count);
        return {
          byStatus,
          byCategory,
          pendingReopen: db.reopenings.filter((r) => r.status === "PENDING").length,
          latest: [...db.complaints].sort((a, b) => b.submitted_at.localeCompare(a.submitted_at)).slice(0, 6).map((c) => toView(db, c, u)),
        };
      }),
  },

  reports: {
    generate: (q: { from: string; to: string; departmentId?: string }) =>
      request("GET", `/reports/summary?from=${q.from}&to=${q.to}&department=${q.departmentId ?? ""}`, () => {
        const db = loadDB();
        const u = requireUser(db, "ADMIN");
        const from = new Date(q.from + "T00:00:00").getTime();
        const to = new Date(q.to + "T23:59:59").getTime();
        if (isNaN(from) || isNaN(to) || from > to) validation({ from: m("'From' must be before 'To'.", "يجب أن يكون تاريخ البداية قبل النهاية.") });
        let rows = db.complaints.filter((c) => {
          const t = new Date(c.submitted_at).getTime();
          return t >= from && t <= to;
        });
        if (q.departmentId) rows = rows.filter((c) => currentDept(db, c.id) === q.departmentId);
        const resolveDays = (c: Complaint) => {
          const r = db.resolutions.filter((x) => x.complaint_id === c.id).sort((a, b) => a.resolution_no - b.resolution_no)[0];
          return r ? (new Date(r.resolved_at).getTime() - new Date(c.submitted_at).getTime()) / DAY : null;
        };
        const stats = (set: Complaint[]) => {
          const times = set.map(resolveDays).filter((x): x is number => x !== null);
          const resolvedCount = times.length;
          const reopened = set.filter((c) => db.reopenings.some((r) => r.complaint_id === c.id)).length;
          const fb = db.feedback.filter((f) => set.some((c) => c.id === f.complaint_id));
          return {
            count: set.length,
            avgResolutionDays: times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0,
            reopened,
            reopeningRate: resolvedCount ? reopened / resolvedCount : 0,
            avgRating: fb.length ? fb.reduce((a, b) => a + b.rating, 0) / fb.length : 0,
            ratings: fb.length,
          };
        };
        const days = Math.min(120, Math.ceil((to - from) / DAY));
        const bucket = days > 45 ? 7 : 1;
        const trend: { date: string; submitted: number; resolved: number }[] = [];
        for (let t = from; t <= to; t += bucket * DAY) {
          const end = t + bucket * DAY;
          trend.push({
            date: new Date(t).toISOString().slice(0, 10),
            submitted: rows.filter((c) => { const x = new Date(c.submitted_at).getTime(); return x >= t && x < end; }).length,
            resolved: db.resolutions.filter((r) => rows.some((c) => c.id === r.complaint_id) && new Date(r.resolved_at).getTime() >= t && new Date(r.resolved_at).getTime() < end).length,
          });
        }
        void u;
        return {
          kpis: stats(rows),
          byStatus: STATUSES.map((s) => ({ status: s, count: rows.filter((c) => c.status === s).length })),
          byCategory: db.categories.map((cat) => ({ id: cat.id, name_en: cat.name_en, name_ar: cat.name_ar, count: rows.filter((c) => c.category_id === cat.id).length })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count),
          byDepartment: db.departments.map((d) => ({ id: d.id, name_en: d.name_en, name_ar: d.name_ar, ...stats(rows.filter((c) => currentDept(db, c.id) === d.id)) })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count),
          trend,
        };
      }),
  },

  users: {
    list: (q: { page?: number; q?: string; role?: RoleName | ""; status?: "" | "ACTIVE" | "INACTIVE" } = {}) =>
      request("GET", "/users", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        let rows = db.users.map((u) => ({
          ...u,
          password: undefined,
          role: ROLE_BY_ID[u.role_id],
          department_en: db.departments.find((d) => d.id === u.department_id)?.name_en ?? null,
          department_ar: db.departments.find((d) => d.id === u.department_id)?.name_ar ?? null,
          permissions: perms(db, u.id),
        }));
        const s = q.q?.trim().toLowerCase();
        if (s) rows = rows.filter((u) => u.full_name.toLowerCase().includes(s) || u.login_id.toLowerCase().includes(s));
        if (q.role) rows = rows.filter((u) => u.role === q.role);
        if (q.status) rows = rows.filter((u) => u.status === q.status);
        rows.sort((a, b) => a.role_id - b.role_id || a.full_name.localeCompare(b.full_name));
        return paginate(rows, q.page, 20);
      }),
    create: (input: { login_id: string; full_name: string; role: RoleName; department_id: string | null }) =>
      request("POST", "/users", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        const errs: Record<string, string> = {};
        if (len(input.full_name) < 3) errs.full_name = m("Full name is required (min. 3 characters).", "الاسم الكامل مطلوب (3 أحرف على الأقل).");
        if (input.role === "STUDENT" && !/^\d{8}$/.test(input.login_id.trim())) errs.login_id = m("University ID must be 8 digits.", "الرقم الجامعي يجب أن يتكون من 8 أرقام.");
        if (input.role !== "STUDENT" && !/^(STF|ADM)-\d{4}$/i.test(input.login_id.trim())) errs.login_id = m("Staff ID format: STF-1234 or ADM-1234.", "صيغة رقم الموظف: STF-1234 أو ADM-1234.");
        if (db.users.some((u) => u.login_id.toLowerCase() === input.login_id.trim().toLowerCase())) errs.login_id = m("This login ID already exists.", "رقم الدخول هذا موجود بالفعل.");
        if (input.role === "DEPARTMENT_STAFF" && !input.department_id) errs.department_id = m("Department is required for staff.", "القسم مطلوب للموظفين.");
        if (Object.keys(errs).length) validation(errs);
        const temp = `Tmp${Math.floor(1000 + Math.random() * 9000)}!x`;
        const u: User = {
          id: nextId(db, "u"),
          login_id: input.login_id.trim().toUpperCase(),
          full_name: input.full_name.trim(),
          password: temp,
          role_id: ROLE_ID[input.role],
          department_id: input.role === "DEPARTMENT_STAFF" ? input.department_id : null,
          status: "ACTIVE",
          preferred_language: "en",
          failed_login_count: 0,
          locked_until: null,
          must_change_password: true,
          created_at: now(),
          last_login_at: null,
        };
        db.users.push(u);
        saveDB(db);
        return { id: u.id, temporaryPassword: temp };
      }),
    update: (id: string, patch: { full_name?: string; status?: "ACTIVE" | "INACTIVE"; department_id?: string | null }) =>
      request("PATCH", `/users/${id}`, () => {
        const db = loadDB();
        const me = requireUser(db, "ADMIN");
        const u = db.users.find((x) => x.id === id);
        if (!u) notFound();
        if (patch.status === "INACTIVE" && u.id === me.id) throw new ApiError(409, "SELF_DEACTIVATION", m("You cannot deactivate your own account.", "لا يمكنك تعطيل حسابك."));
        if (patch.full_name !== undefined) {
          if (len(patch.full_name) < 3) validation({ full_name: m("Full name is required.", "الاسم الكامل مطلوب.") });
          u.full_name = patch.full_name.trim();
        }
        if (patch.status) u.status = patch.status;
        if (patch.department_id !== undefined && u.role_id === 2) {
          if (!patch.department_id) validation({ department_id: m("Department is required for staff.", "القسم مطلوب للموظفين.") });
          u.department_id = patch.department_id;
        }
        saveDB(db);
        return { ok: true };
      }),
    resetPassword: (id: string) =>
      request("POST", `/users/${id}/reset-password`, () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        const u = db.users.find((x) => x.id === id);
        if (!u) notFound();
        const temp = `Tmp${Math.floor(1000 + Math.random() * 9000)}!x`;
        u.password = temp;
        u.must_change_password = true;
        u.failed_login_count = 0;
        u.locked_until = null;
        saveDB(db);
        return { temporaryPassword: temp };
      }),
    setPermission: (id: string, code: PermissionCode, grant: boolean) =>
      request("POST", `/users/${id}/permissions`, () => {
        const db = loadDB();
        const me = requireUser(db, "ADMIN");
        const target = db.users.find((x) => x.id === id);
        if (!target) notFound();
        const audit = (outcome: "SUCCESS" | "DENIED", details: string) =>
          db.audit.unshift({ id: nextId(db, "al"), event_type: grant ? "PERMISSION_GRANTED" : "PERMISSION_REVOKED", actor_user_id: me.id, complaint_id: null, outcome, justification: null, ip_address: "10.20.1.15", details, created_at: now() });
        if (!perms(db, me.id).includes("MANAGE_PERMISSIONS")) {
          audit("DENIED", `${code} → ${target.login_id} (missing MANAGE_PERMISSIONS)`);
          saveDB(db);
          throw new ApiError(403, "FORBIDDEN", m("Only an Admin holding MANAGE_PERMISSIONS can change this permission.", "فقط المسؤول الذي يملك صلاحية MANAGE_PERMISSIONS يمكنه تغيير هذه الصلاحية."));
        }
        if (target.role_id !== 3) validation({ permission: m("This permission can only be granted to Admins.", "يمكن منح هذه الصلاحية للمسؤولين فقط.") });
        const active = db.userPermissions.find((p) => p.user_id === id && p.permission_code === code && !p.revoked_at);
        if (grant && !active) db.userPermissions.push({ id: nextId(db, "up"), user_id: id, permission_code: code, granted_by: me.id, granted_at: now(), revoked_at: null });
        if (!grant && active) active.revoked_at = now();
        audit("SUCCESS", `${code} → ${target.login_id}`);
        saveDB(db);
        return { ok: true };
      }),
  },

  departments: {
    list: () =>
      request("GET", "/departments?all=true", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        return db.departments.map((d) => ({
          ...d,
          staffCount: db.users.filter((u) => u.department_id === d.id && u.role_id === 2).length,
          openCount: db.complaints.filter((c) => currentDept(db, c.id) === d.id && (c.status === "ASSIGNED" || c.status === "IN_PROGRESS")).length,
        }));
      }),
    save: (input: { id?: string; name_en: string; name_ar: string; is_active: boolean }) =>
      request(input.id ? "PUT" : "POST", input.id ? `/departments/${input.id}` : "/departments", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        const errs: Record<string, string> = {};
        if (len(input.name_en) < 2) errs.name_en = m("English name is required.", "الاسم الإنجليزي مطلوب.");
        if (len(input.name_ar) < 2) errs.name_ar = m("Arabic name is required.", "الاسم العربي مطلوب.");
        if (db.departments.some((d) => d.id !== input.id && d.name_en.toLowerCase() === input.name_en.trim().toLowerCase())) errs.name_en = m("A department with this name already exists.", "يوجد قسم بهذا الاسم بالفعل.");
        if (db.departments.some((d) => d.id !== input.id && d.name_ar === input.name_ar.trim())) errs.name_ar = m("A department with this name already exists.", "يوجد قسم بهذا الاسم بالفعل.");
        if (Object.keys(errs).length) validation(errs);
        if (input.id) {
          const d = db.departments.find((x) => x.id === input.id);
          if (!d) notFound();
          Object.assign(d, { name_en: input.name_en.trim(), name_ar: input.name_ar.trim(), is_active: input.is_active });
        } else db.departments.push({ id: nextId(db, "dep"), name_en: input.name_en.trim(), name_ar: input.name_ar.trim(), is_active: input.is_active, created_at: now() });
        saveDB(db);
        return { ok: true };
      }),
  },

  categories: {
    list: () =>
      request("GET", "/categories?all=true", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        return db.categories.map((c) => ({
          ...c,
          department_en: db.departments.find((d) => d.id === c.default_department_id)?.name_en ?? null,
          department_ar: db.departments.find((d) => d.id === c.default_department_id)?.name_ar ?? null,
          complaintCount: db.complaints.filter((x) => x.category_id === c.id).length,
        }));
      }),
    save: (input: { id?: string; name_en: string; name_ar: string; default_department_id: string | null; is_active: boolean }) =>
      request(input.id ? "PUT" : "POST", input.id ? `/categories/${input.id}` : "/categories", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        const errs: Record<string, string> = {};
        if (len(input.name_en) < 2) errs.name_en = m("English name is required.", "الاسم الإنجليزي مطلوب.");
        if (len(input.name_ar) < 2) errs.name_ar = m("Arabic name is required.", "الاسم العربي مطلوب.");
        if (db.categories.some((d) => d.id !== input.id && d.name_en.toLowerCase() === input.name_en.trim().toLowerCase())) errs.name_en = m("A category with this name already exists.", "توجد فئة بهذا الاسم بالفعل.");
        if (Object.keys(errs).length) validation(errs);
        if (input.id) {
          const c = db.categories.find((x) => x.id === input.id);
          if (!c) notFound();
          Object.assign(c, { name_en: input.name_en.trim(), name_ar: input.name_ar.trim(), default_department_id: input.default_department_id, is_active: input.is_active });
        } else db.categories.push({ id: nextId(db, "cat"), name_en: input.name_en.trim(), name_ar: input.name_ar.trim(), default_department_id: input.default_department_id, is_active: input.is_active } as Category);
        saveDB(db);
        return { ok: true };
      }),
  },

  identity: {
    reveal: (complaintId: string, justification: string) =>
      request("POST", `/complaints/${complaintId}/identity-access`, () => {
        const db = loadDB();
        const u = requireUser(db);
        const c = db.complaints.find((x) => x.id === complaintId);
        const log = (outcome: "SUCCESS" | "DENIED", details: string | null) =>
          db.audit.unshift({ id: nextId(db, "al"), event_type: "ANON_IDENTITY_ACCESS", actor_user_id: u.id, complaint_id: c?.id ?? null, outcome, justification: justification.trim() || null, ip_address: "10.20.1.15", details, created_at: now() });
        if (ROLE_BY_ID[u.role_id] !== "ADMIN" || !perms(db, u.id).includes("VIEW_ANONYMOUS_IDENTITY")) {
          log("DENIED", "Missing permission VIEW_ANONYMOUS_IDENTITY");
          saveDB(db);
          throw new ApiError(403, "FORBIDDEN", m("Access denied. You do not hold VIEW_ANONYMOUS_IDENTITY. This attempt was logged.", "تم رفض الوصول. لا تملك صلاحية VIEW_ANONYMOUS_IDENTITY. تم تسجيل هذه المحاولة."));
        }
        if (!c) notFound();
        if (!c.is_anonymous) validation({ justification: m("This complaint is not anonymous.", "هذه الشكوى ليست مجهولة.") });
        if (len(justification) < 10) validation({ justification: m("Justification of at least 10 characters is required.", "المبرر مطلوب (10 أحرف على الأقل).") });
        const s = db.users.find((x) => x.id === c.student_id)!;
        log("SUCCESS", null);
        saveDB(db);
        return { full_name: s.full_name, login_id: s.login_id, revealed_at: now() };
      }),
  },

  audit: {
    list: (q: { page?: number; pageSize?: number; eventType?: AuditLog["event_type"] | "" } = {}) =>
      request("GET", "/audit-logs", () => {
        const db = loadDB();
        requireUser(db, "ADMIN");
        let rows = db.audit.map((a) => ({ ...a, actor_name: a.actor_user_id ? userName(db, a.actor_user_id) : "(unknown)", complaint_no: db.complaints.find((c) => c.id === a.complaint_id)?.complaint_no ?? null }));
        if (q.eventType) rows = rows.filter((a) => a.event_type === q.eventType);
        rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
        return paginate(rows, q.page, q.pageSize ?? 20);
      }),
  },

  system: {
    health: () => request("GET", "/health", () => ({ status: "UP", api: "v1", database: "PostgreSQL 16", latencyMs: Math.round(8 + Math.random() * 20) })),
    reset: () =>
      request("POST", "/admin/demo/reset", () => {
        resetDB();
        return { ok: true };
      }),
  },
};

function lang_ar() {
  return typeof window !== "undefined" && window.localStorage.getItem("collegecare.lang") === "ar";
}

export type Api = typeof api;
export type DepartmentRow = Awaited<ReturnType<typeof api.departments.list>>[number];
export type CategoryRow = Awaited<ReturnType<typeof api.categories.list>>[number];
export type UserRow = Awaited<ReturnType<typeof api.users.list>>["items"][number];
export type ReportData = Awaited<ReturnType<typeof api.reports.generate>>;
export type { Department, Category };
