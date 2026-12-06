"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Status } from "./types";

export type Lang = "en" | "ar";

/** English text is the key; Arabic translation is the value. */
const AR: Record<string, string> = {
  // general
  "CollegeCare": "كوليدج كير",
  "College Complaints & Issue Management System": "نظام إدارة شكاوى ومشكلات الكلية",
  Dashboard: "لوحة التحكم",
  "Submit Complaint": "تقديم شكوى",
  "My Complaints": "شكاواي",
  Notifications: "الإشعارات",
  "Log out": "تسجيل الخروج",
  "Assigned Complaints": "الشكاوى المسندة",
  "All Complaints": "جميع الشكاوى",
  "Reopening Requests": "طلبات إعادة الفتح",
  Users: "المستخدمون",
  Departments: "الأقسام",
  Categories: "الفئات",
  Reports: "التقارير",
  Feedback: "التقييمات",
  "Audit Log": "سجل التدقيق",
  "Change password": "تغيير كلمة المرور",
  Student: "طالب",
  "Department Staff": "موظف قسم",
  Staff: "موظف",
  Admin: "مسؤول",
  STUDENT: "طالب",
  DEPARTMENT_STAFF: "موظف قسم",
  ADMIN: "مسؤول",
  Loading: "جارٍ التحميل",
  Retry: "إعادة المحاولة",
  Cancel: "إلغاء",
  Save: "حفظ",
  Close: "إغلاق",
  Confirm: "تأكيد",
  Search: "بحث",
  All: "الكل",
  Yes: "نعم",
  No: "لا",
  Status: "الحالة",
  Category: "الفئة",
  Department: "القسم",
  Title: "العنوان",
  Number: "الرقم",
  Submitted: "تاريخ التقديم",
  "Last update": "آخر تحديث",
  Submitter: "مقدم الشكوى",
  Anonymous: "مجهول",
  Location: "الموقع",
  Description: "الوصف",
  Actions: "الإجراءات",
  Previous: "السابق",
  Next: "التالي",
  Page: "صفحة",
  of: "من",
  results: "نتيجة",
  "No results": "لا توجد نتائج",
  "Something went wrong": "حدث خطأ ما",
  "Mark all as read": "تعليم الكل كمقروء",
  "Unread only": "غير المقروءة فقط",
  "No notifications yet": "لا توجد إشعارات بعد",
  "You will be notified when the status of your complaints changes.": "سيتم إشعارك عند تغيير حالة شكاواك.",
  "Reset demo data": "إعادة ضبط بيانات العرض",
  "Demo data was reset": "تمت إعادة ضبط بيانات العرض",
  "Connected": "متصل",
  "Sort": "ترتيب",
  Newest: "الأحدث",
  Oldest: "الأقدم",
  "Recently updated": "آخر تحديث",
  "Filter": "تصفية",
  "View": "عرض",
  "Open": "فتح",
  Back: "رجوع",
  Overview: "نظرة عامة",
  History: "السجل",
  Assignments: "الإسنادات",
  "Internal notes": "ملاحظات داخلية",
  Resolutions: "الحلول",
  Reopening: "إعادة الفتح",
  Attachments: "المرفقات",
  "No attachments": "لا توجد مرفقات",
  // login
  "Sign in": "تسجيل الدخول",
  "Student Login": "دخول الطلاب",
  "Staff / Admin Login": "دخول الموظفين / المسؤولين",
  "University ID": "الرقم الجامعي",
  "Staff ID": "رقم الموظف",
  Password: "كلمة المرور",
  "Quick demo access": "دخول سريع للعرض",
  "Login as Student": "الدخول كطالب",
  "Login as Staff": "الدخول كموظف",
  "Login as Admin": "الدخول كمسؤول",
  "Demo accounts use the password": "حسابات العرض تستخدم كلمة المرور",
  "Forgot your password? Contact the IT help desk.": "نسيت كلمة المرور؟ تواصل مع مكتب الدعم الفني.",
  "Submit, track and resolve campus issues — transparently.": "قدّم وتابع وحل مشكلات الحرم الجامعي — بشفافية.",
  "Anonymous option": "خيار عدم الكشف عن الهوية",
  "Live status tracking": "متابعة الحالة لحظيًا",
  "Bilingual & mobile": "ثنائي اللغة ويدعم الجوال",
  "Your identity is hidden from staff.": "هويتك مخفية عن الموظفين.",
  "8 statuses with a full audit trail.": "8 حالات مع سجل تدقيق كامل.",
  "Arabic and English on any device.": "العربية والإنجليزية على أي جهاز.",
  // password
  "Current password": "كلمة المرور الحالية",
  "New password": "كلمة المرور الجديدة",
  "Confirm new password": "تأكيد كلمة المرور الجديدة",
  "Password changed successfully": "تم تغيير كلمة المرور بنجاح",
  "You must change your temporary password before continuing.": "يجب تغيير كلمة المرور المؤقتة قبل المتابعة.",
  "At least 8 characters, letters and digits.": "8 أحرف على الأقل، حروف وأرقام.",
  // student
  "Welcome back": "مرحبًا بعودتك",
  "Total complaints": "إجمالي الشكاوى",
  "Open complaints": "الشكاوى المفتوحة",
  "Resolved / Closed": "تم حلها / مغلقة",
  "Unread notifications": "إشعارات غير مقروءة",
  "Recent complaints": "أحدث الشكاوى",
  "View all": "عرض الكل",
  "New complaint": "شكوى جديدة",
  "You have not submitted any complaints yet.": "لم تقدم أي شكوى بعد.",
  "Submit your first complaint": "قدّم شكواك الأولى",
  "Select a category": "اختر فئة",
  "Short summary (5-150 characters)": "ملخص قصير (5-150 حرفًا)",
  "Describe the problem (20-2000 characters)": "صف المشكلة (20-2000 حرف)",
  "Problem location": "موقع المشكلة",
  "Building, floor, room": "المبنى، الدور، الغرفة",
  "Images (optional)": "صور (اختياري)",
  "Drop images here or click to upload": "اسحب الصور هنا أو انقر للرفع",
  "JPG, JPEG, PNG | max 5 MB each | up to 5 images": "JPG وJPEG وPNG | حد أقصى 5 ميجابايت لكل صورة | حتى 5 صور",
  "Submit anonymously": "تقديم دون الكشف عن الهوية",
  "Staff never see who you are. Only an Admin with a special permission can, and every access is logged.": "لا يرى الموظفون هويتك أبدًا. فقط مسؤول لديه صلاحية خاصة يمكنه ذلك، ويتم تسجيل كل وصول.",
  "Submit complaint": "تقديم الشكوى",
  Tips: "نصائح",
  "Choose the closest category": "اختر أقرب فئة",
  "Give the exact location": "حدد الموقع بدقة",
  "Add a clear photo if possible": "أضف صورة واضحة إن أمكن",
  "Complaint submitted": "تم تقديم الشكوى",
  "Your complaint number is": "رقم شكواك هو",
  "Keep this number to track your complaint.": "احتفظ بهذا الرقم لمتابعة شكواك.",
  "View complaint": "عرض الشكوى",
  "Submit another": "تقديم شكوى أخرى",
  Complaint: "الشكوى",
  "Status and department": "الحالة والقسم",
  "Not assigned yet": "لم يتم الإسناد بعد",
  "View history": "عرض السجل",
  "Give feedback": "تقييم الحل",
  "Request reopening": "طلب إعادة الفتح",
  "Reopening is possible within 14 days after resolution when no request is pending.": "إعادة الفتح ممكنة خلال 14 يومًا من الحل عند عدم وجود طلب معلق.",
  "Internal staff notes are never shown here.": "ملاحظات الموظفين الداخلية لا تظهر هنا أبدًا.",
  Resolution: "الحل",
  "Resolved on": "تم الحل في",
  "Complaint History": "سجل الشكوى",
  "Status changes of your complaint, oldest first.": "تغييرات حالة شكواك، الأقدم أولًا.",
  "Reopening Request": "طلب إعادة فتح",
  "Why should this complaint be reopened?": "لماذا يجب إعادة فتح هذه الشكوى؟",
  "Reason": "السبب",
  "Send request": "إرسال الطلب",
  "Reopening request sent": "تم إرسال طلب إعادة الفتح",
  "Deadline": "الموعد النهائي",
  "Latest resolution": "آخر حل",
  "Rate the resolution": "قيّم الحل",
  "Comment (optional)": "تعليق (اختياري)",
  "Send feedback": "إرسال التقييم",
  "Thank you for your feedback": "شكرًا لتقييمك",
  "Your rating": "تقييمك",
  "Feedback can be given once per resolution.": "يمكن التقييم مرة واحدة لكل حل.",
  "You already rated this resolution.": "لقد قيّمت هذا الحل بالفعل.",
  "Feedback is available after the complaint is resolved.": "التقييم متاح بعد حل الشكوى.",
  "Pending": "قيد الانتظار",
  "Approved": "مقبول",
  "Rejected": "مرفوض",
  // staff
  "New (Assigned)": "جديدة (مسندة)",
  "In progress": "قيد التنفيذ",
  "Resolved (30 days)": "تم حلها (30 يومًا)",
  "Work queue": "قائمة العمل",
  "Nothing waiting — great job!": "لا شيء بالانتظار — عمل رائع!",
  "Update status": "تحديث الحالة",
  "Start work (In Progress)": "بدء العمل (قيد التنفيذ)",
  "Record resolution": "تسجيل الحل",
  "Add note": "إضافة ملاحظة",
  "Internal Progress Notes": "ملاحظات التقدم الداخلية",
  "INTERNAL — visible to staff and admins only, never to the student.": "داخلي — مرئي للموظفين والمسؤولين فقط، ولا يظهر للطالب أبدًا.",
  "Write an internal note…": "اكتب ملاحظة داخلية…",
  "No notes yet.": "لا توجد ملاحظات بعد.",
  "Note added": "تمت إضافة الملاحظة",
  "Current status": "الحالة الحالية",
  "New status": "الحالة الجديدة",
  "Only valid transitions for your role are listed.": "يتم عرض الانتقالات الصالحة لدورك فقط.",
  "Optional internal note": "ملاحظة داخلية اختيارية",
  "No status change is available for you in the current status.": "لا يوجد تغيير حالة متاح لك في الحالة الحالية.",
  "Status updated": "تم تحديث الحالة",
  "Resolution summary": "ملخص الحل",
  "Describe what was done (10-2000 characters). The student will see this text.": "صف ما تم إنجازه (10-2000 حرف). سيرى الطالب هذا النص.",
  "Mark as resolved": "تعيين كمحلولة",
  "Complaint resolved": "تم حل الشكوى",
  "The complaint must be In Progress to record a resolution.": "يجب أن تكون الشكوى قيد التنفيذ لتسجيل الحل.",
  // admin
  "Admin Dashboard": "لوحة المسؤول",
  "Needs action": "يتطلب إجراء",
  "complaints waiting for review": "شكاوى بانتظار المراجعة",
  "reopening requests pending": "طلبات إعادة فتح معلقة",
  "assigned, not yet started": "مسندة ولم تبدأ بعد",
  "Open reopening requests": "فتح طلبات إعادة الفتح",
  "Complaints by category (30 days)": "الشكاوى حسب الفئة (30 يومًا)",
  "Latest complaints": "أحدث الشكاوى",
  "Start review": "بدء المراجعة",
  "Assign to department": "إسناد إلى قسم",
  "Reassign": "إعادة الإسناد",
  "Reject (reason required)": "رفض (السبب مطلوب)",
  "Close complaint": "إغلاق الشكوى",
  "Only actions valid for the current status are enabled.": "يتم تفعيل الإجراءات الصالحة للحالة الحالية فقط.",
  "View identity (requires permission)": "عرض الهوية (يتطلب صلاحية)",
  "Reject complaint": "رفض الشكوى",
  "Rejection reason": "سبب الرفض",
  "Complaint rejected": "تم رفض الشكوى",
  "Review started": "بدأت المراجعة",
  "Complaint closed": "تم إغلاق الشكوى",
  "Closure note (optional)": "ملاحظة الإغلاق (اختيارية)",
  "Assign / Reassign": "إسناد / إعادة إسناد",
  "Suggested department": "القسم المقترح",
  "Reassignment reason": "سبب إعادة الإسناد",
  "Assignment note (optional)": "ملاحظة الإسناد (اختيارية)",
  "Assign": "إسناد",
  "Complaint assigned": "تم إسناد الشكوى",
  "Current department": "القسم الحالي",
  "Assignment history": "سجل الإسناد",
  "User Management": "إدارة المستخدمين",
  "New user": "مستخدم جديد",
  "Full name": "الاسم الكامل",
  "Login ID": "رقم الدخول",
  Role: "الدور",
  Active: "نشط",
  Inactive: "غير نشط",
  ACTIVE: "نشط",
  INACTIVE: "غير نشط",
  "Last login": "آخر دخول",
  Permissions: "الصلاحيات",
  Deactivate: "تعطيل",
  Activate: "تفعيل",
  "Reset password": "إعادة تعيين كلمة المرور",
  Edit: "تعديل",
  "User created": "تم إنشاء المستخدم",
  "Temporary password": "كلمة المرور المؤقتة",
  "Share it with the user securely. They must change it at first login.": "شاركها مع المستخدم بأمان. يجب تغييرها عند أول دخول.",
  "Grant identity access": "منح صلاحية الهوية",
  "Revoke identity access": "سحب صلاحية الهوية",
  "Department Management": "إدارة الأقسام",
  "New department": "قسم جديد",
  "English name": "الاسم بالإنجليزية",
  "Arabic name": "الاسم بالعربية",
  "Staff members": "الموظفون",
  "Open complaints ": "الشكاوى المفتوحة",
  "Inactive departments receive no assignments.": "الأقسام غير النشطة لا تستقبل إسنادات.",
  "Category Management": "إدارة الفئات",
  "New category": "فئة جديدة",
  "Default department": "القسم الافتراضي",
  "Complaints": "الشكاوى",
  "Inactive categories are not offered for new complaints.": "الفئات غير النشطة لا تظهر للشكاوى الجديدة.",
  "Saved": "تم الحفظ",
  "Requested": "تاريخ الطلب",
  "Student's reason": "سبب الطالب",
  Approve: "موافقة",
  Reject: "رفض",
  "Approve reopening": "الموافقة على إعادة الفتح",
  "Reject reopening": "رفض إعادة الفتح",
  "The complaint returns to Under Review and must be assigned again.": "تعود الشكوى إلى قيد المراجعة ويجب إسنادها مرة أخرى.",
  "The complaint stays Closed. A reason is mandatory and is sent to the student.": "تبقى الشكوى مغلقة. السبب إلزامي ويُرسل إلى الطالب.",
  "Decision note (optional)": "ملاحظة القرار (اختيارية)",
  "Reopening approved": "تمت الموافقة على إعادة الفتح",
  "Reopening rejected": "تم رفض إعادة الفتح",
  "No pending reopening requests.": "لا توجد طلبات إعادة فتح معلقة.",
  "Decided by": "بت فيه",
  From: "من",
  To: "إلى",
  Generate: "إنشاء",
  "Export CSV": "تصدير CSV",
  "Complaints in range": "الشكاوى في الفترة",
  "Avg. resolution time": "متوسط وقت الحل",
  "Reopening rate": "معدل إعادة الفتح",
  "Average rating": "متوسط التقييم",
  "Complaints by category": "الشكاوى حسب الفئة",
  "Complaints by status": "الشكاوى حسب الحالة",
  "By department": "حسب القسم",
  "Avg. resolution (days)": "متوسط الحل (أيام)",
  Reopened: "أعيد فتحها",
  "Avg. rating": "متوسط التقييم",
  "Aggregated data only - no identities": "بيانات مجمعة فقط - بدون هويات",
  "Submitted vs resolved over time": "المقدمة مقابل المحلولة عبر الزمن",
  days: "أيام",
  "Rating distribution": "توزيع التقييمات",
  Rating: "التقييم",
  Comment: "التعليق",
  "No feedback yet.": "لا توجد تقييمات بعد.",
  "Restricted: anonymous submitter identity": "مقيد: هوية مقدم الشكوى المجهول",
  "RESTRICTED ACCESS - Every attempt is recorded in the audit log (who, which complaint, when, outcome, reason).": "وصول مقيد - تُسجل كل محاولة في سجل التدقيق (من، أي شكوى، متى، النتيجة، السبب).",
  "You can see this screen because you hold the permission VIEW_ANONYMOUS_IDENTITY.": "يمكنك رؤية هذه الشاشة لأنك تملك صلاحية VIEW_ANONYMOUS_IDENTITY.",
  "You do NOT hold VIEW_ANONYMOUS_IDENTITY. Any attempt will be denied and logged.": "أنت لا تملك صلاحية VIEW_ANONYMOUS_IDENTITY. سيتم رفض أي محاولة وتسجيلها.",
  "Justification (required, at least 10 characters)": "المبرر (مطلوب، 10 أحرف على الأقل)",
  "Why do you need to see this identity?": "لماذا تحتاج لرؤية هذه الهوية؟",
  "I understand this access is logged and may be reviewed": "أفهم أن هذا الوصول مسجل وقد تتم مراجعته",
  "Show identity": "إظهار الهوية",
  "Identity (shown after confirmation)": "الهوية (تظهر بعد التأكيد)",
  Name: "الاسم",
  "(hidden)": "(مخفي)",
  "One complaint at a time.": "شكوى واحدة في كل مرة.",
  "Without permission: access denied, no data returned, attempt logged.": "بدون صلاحية: يُرفض الوصول، لا تُعاد بيانات، وتُسجل المحاولة.",
  "Confirm identity access": "تأكيد الوصول إلى الهوية",
  "This will reveal the submitter of this complaint and write an audit record with your name and justification. Continue?": "سيكشف هذا عن مقدم الشكوى ويسجل سجل تدقيق باسمك ومبررك. هل تريد المتابعة؟",
  "Identity revealed — audit record written": "تم كشف الهوية — تم تسجيل سجل التدقيق",
  "Recent identity-access audit records": "أحدث سجلات تدقيق الوصول إلى الهوية",
  Event: "الحدث",
  Actor: "المنفذ",
  Outcome: "النتيجة",
  Justification: "المبرر",
  Time: "الوقت",
  Details: "التفاصيل",
  "IP address": "عنوان IP",
  "Search by number, title, location…": "ابحث بالرقم أو العنوان أو الموقع…",
  "Anonymity": "الهوية",
  "Anonymous only": "المجهولة فقط",
  "Named only": "المعروفة فقط",
  "No complaints match your filters.": "لا توجد شكاوى تطابق عوامل التصفية.",
  "Clear filters": "مسح عوامل التصفية",
  "System": "النظام",
  "students": "طلاب",
  "Every status change is recorded and cannot be edited.": "يتم تسجيل كل تغيير حالة ولا يمكن تعديله.",
  "Department staff": "موظف القسم",
  "Resolve": "حل",
  "This complaint is anonymous.": "هذه الشكوى مجهولة الهوية.",
  "Reveal identity": "كشف الهوية",
  "Revealed": "تم الكشف",
  "Anonymous complaints show 'Anonymous' to staff. Your identity is never shown to them.": "تظهر الشكاوى المجهولة باسم 'مجهول' للموظفين. لا تظهر هويتك لهم أبدًا.",
  "Showing": "عرض",
  "Language": "اللغة",
  "Demo mode": "وضع العرض",
  "Reset all demo data to the original seed? All changes will be lost.": "إعادة ضبط جميع بيانات العرض؟ ستفقد جميع التغييرات.",
};

const STATUS_AR: Record<Status, string> = {
  SUBMITTED: "مُقدَّمة",
  UNDER_REVIEW: "قيد المراجعة",
  ASSIGNED: "مُسنَدة",
  IN_PROGRESS: "قيد التنفيذ",
  RESOLVED: "تم الحل",
  REOPENING_REQUESTED: "طلب إعادة فتح",
  CLOSED: "مغلقة",
  REJECTED: "مرفوضة",
};
const STATUS_EN: Record<Status, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  REOPENING_REQUESTED: "Reopening Requested",
  CLOSED: "Closed",
  REJECTED: "Rejected",
};

interface I18nCtx {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  t: (s: string) => string;
  st: (s: Status) => string;
  /** pick localized name from an object with name_en / name_ar */
  nm: (o: { name_en?: string | null; name_ar?: string | null } | null | undefined) => string;
  fmtDate: (iso: string | null | undefined, withTime?: boolean) => string;
  fmtNum: (n: number, digits?: number) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (localStorage.getItem("collegecare.lang") as Lang) || "en";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("collegecare.lang", l);
    setLangState(l);
  }, []);

  const t = useCallback((s: string) => (lang === "ar" ? AR[s] ?? s : s), [lang]);
  const st = useCallback((s: Status) => (lang === "ar" ? STATUS_AR[s] : STATUS_EN[s]), [lang]);
  const nm = useCallback(
    (o: { name_en?: string | null; name_ar?: string | null } | null | undefined) =>
      !o ? "-" : (lang === "ar" ? o.name_ar : o.name_en) || o.name_en || "-",
    [lang]
  );
  const fmtDate = useCallback(
    (iso: string | null | undefined, withTime = true) => {
      if (!iso) return "-";
      const d = new Date(iso);
      return d.toLocaleString(lang === "ar" ? "ar-EG" : "en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      });
    },
    [lang]
  );
  const fmtNum = useCallback(
    (n: number, digits = 0) => n.toLocaleString(lang === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }),
    [lang]
  );

  return (
    <Ctx.Provider value={{ lang, dir: lang === "ar" ? "rtl" : "ltr", setLang, t, st, nm, fmtDate, fmtNum }}>
      {children}
    </Ctx.Provider>
  );
}

export function useI18n() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n outside provider");
  return c;
}

export const statusLabelEn = STATUS_EN;
