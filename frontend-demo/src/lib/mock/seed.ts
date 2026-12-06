import type {
  Assignment,
  Attachment,
  AuditLog,
  Category,
  Complaint,
  DB,
  Department,
  Feedback,
  HistoryEntry,
  Notification,
  ProgressNote,
  ReopeningRequest,
  Resolution,
  Status,
  User,
  UserPermission,
} from "../types";

export const DB_VERSION = 3;
export const DEMO_PASSWORD = "Demo@123";

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function uuid(rand: () => number = Math.random): string {
  const h = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < 32; i++) s += h[Math.floor(rand() * 16)];
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-4${s.slice(13, 16)}-a${s.slice(17, 20)}-${s.slice(20)}`;
}

/** Placeholder "photo" generated as an SVG data URI (no network). */
export function placeholderImage(label: string, hue: number): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='320' viewBox='0 0 480 320'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},45%,72%)'/><stop offset='1' stop-color='hsl(${(hue + 40) % 360},40%,45%)'/></linearGradient></defs><rect width='480' height='320' fill='url(#g)'/><circle cx='380' cy='80' r='36' fill='rgba(255,255,255,0.45)'/><path d='M0 260 L120 150 L210 230 L300 170 L480 290 L480 320 L0 320 Z' fill='rgba(0,0,0,0.18)'/><rect x='20' y='20' width='${Math.min(440, label.length * 11 + 30)}' height='36' rx='6' fill='rgba(0,0,0,0.35)'/><text x='35' y='44' font-family='Arial' font-size='17' fill='white'>${label.replace(/[<&>']/g, "")}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEPTS: [string, string, string][] = [
  ["dep-maint", "Maintenance", "الصيانة"],
  ["dep-it", "IT Services", "خدمات تقنية المعلومات"],
  ["dep-fac", "Facilities & Cleaning", "المرافق والنظافة"],
  ["dep-sa", "Student Affairs", "شؤون الطلاب"],
  ["dep-aa", "Academic Affairs", "الشؤون الأكاديمية"],
  ["dep-lib", "Library", "المكتبة"],
  ["dep-sec", "Security & Safety", "الأمن والسلامة"],
  ["dep-caf", "Cafeteria Services", "خدمات الكافتيريا"],
];

const CATS: [string, string, string, string][] = [
  ["cat-ac", "Air Conditioning", "التكييف", "dep-maint"],
  ["cat-elec", "Electrical", "الكهرباء", "dep-maint"],
  ["cat-net", "Network & WiFi", "الشبكة والواي فاي", "dep-it"],
  ["cat-equip", "Classroom Equipment", "معدات القاعات", "dep-it"],
  ["cat-clean", "Cleanliness & Restrooms", "النظافة ودورات المياه", "dep-fac"],
  ["cat-plumb", "Plumbing", "السباكة", "dep-maint"],
  ["cat-caf", "Cafeteria & Food", "الكافتيريا والطعام", "dep-caf"],
  ["cat-acad", "Academic Services", "الخدمات الأكاديمية", "dep-aa"],
  ["cat-lib", "Library Services", "خدمات المكتبة", "dep-lib"],
];

type Tpl = [string, string, string, string]; // category, title, description, location
const TEMPLATES: Tpl[] = [
  ["cat-ac", "Broken AC in Computer Lab 2", "The air conditioner in Computer Lab 2 has not been working for three days. The room gets extremely hot in the afternoon and several PCs shut down from overheating during the practical session.", "Building C, 2nd floor, Lab 2"],
  ["cat-ac", "AC leaking water in Hall 5", "The AC unit above the door in Hall 5 is leaking water onto the floor. Students slipped twice this week. Please fix it before the midterm exams.", "Main Building, Hall 5"],
  ["cat-ac", "No cooling in the library reading room", "The central cooling in the quiet reading room is off. It is impossible to study there after 11 AM.", "Library, 1st floor, reading room"],
  ["cat-elec", "Power sockets not working in Hall 3", "Most of the power sockets along the left wall of Hall 3 are dead, so we cannot charge laptops during long lectures.", "Main Building, Hall 3"],
  ["cat-elec", "Flickering lights in corridor B", "The ceiling lights in corridor B keep flickering at night, which is a safety concern for students leaving late from labs.", "Building B, ground floor corridor"],
  ["cat-net", "WiFi down in Building C", "The campus WiFi (CollegeCare-Student) has been disconnecting every few minutes in Building C since Sunday. We cannot access the LMS during labs.", "Building C, all floors"],
  ["cat-net", "Cannot log in to student WiFi", "My university credentials are rejected by the student WiFi portal although they work on the LMS. Several classmates have the same problem.", "Engineering Building, 3rd floor"],
  ["cat-net", "Very slow internet in the library", "Internet speed in the library is too slow to download lecture materials; pages time out repeatedly.", "Library, ground floor"],
  ["cat-equip", "Projector not working in Hall 1", "The projector in Hall 1 shows a 'no signal' message with every laptop. The lecturer had to cancel the slides for two lectures.", "Main Building, Hall 1"],
  ["cat-equip", "Broken chair, Hall 3", "The chair in row 4 is broken and unsafe to sit on. Please replace it before someone gets injured.", "Hall 3, row 4"],
  ["cat-equip", "Microphone not working in Auditorium", "The wireless microphone in the main auditorium keeps cutting out, so students in the back rows cannot hear the lecture.", "Main Auditorium"],
  ["cat-equip", "Smart board frozen in Room 204", "The smart board in Room 204 freezes after a few minutes and needs a restart each time.", "Building A, Room 204"],
  ["cat-clean", "Dirty restrooms in Building A", "The restrooms on the first floor of Building A have not been cleaned for days. There is no soap and the bins are overflowing.", "Building A, 1st floor restrooms"],
  ["cat-clean", "Garbage not collected near the cafeteria", "Garbage bags have been left next to the cafeteria entrance since the weekend and smell very bad.", "Cafeteria entrance"],
  ["cat-clean", "Lecture hall floor very dirty", "Hall 7 floor is covered with dust and paper after the weekend event and was not cleaned before Sunday's lectures.", "Main Building, Hall 7"],
  ["cat-plumb", "No water in Block B", "There is no water in the restrooms of Block B since this morning.", "Block B, ground floor"],
  ["cat-plumb", "Water fountain broken", "The drinking water fountain next to the stairs is broken and leaking.", "Building C, ground floor stairs"],
  ["cat-caf", "Cafeteria food served cold", "Hot meals at the cafeteria are often served cold at lunch time, and the microwave is out of order.", "Main Cafeteria"],
  ["cat-caf", "Overpriced water bottles", "The price of water bottles at the cafeteria increased again and is higher than the price list posted on the wall.", "Main Cafeteria, counter 2"],
  ["cat-acad", "Course registration page error", "The registration system shows an error when I try to add the elective course CS-412 although seats are available.", "Online — registration portal"],
  ["cat-acad", "Exam timetable clash", "The final exams of MATH-301 and PHYS-210 are scheduled at the same time on the published timetable.", "Academic Affairs office"],
  ["cat-lib", "Not enough copies of textbook", "The library has only two copies of the Data Structures textbook for more than 200 students.", "Library, reference section"],
  ["cat-lib", "Library closes earlier than announced", "The library closed at 6 PM yesterday although the posted hours say 9 PM during exam period.", "Central Library"],
  ["cat-ac", "التكييف لا يعمل في معمل الفيزياء", "جهاز التكييف في معمل الفيزياء معطل منذ أسبوع والحرارة مرتفعة جدًا أثناء التجارب العملية.", "مبنى العلوم، الدور الأول"],
  ["cat-clean", "دورات المياه غير نظيفة", "دورات المياه في الدور الثاني بمبنى الهندسة غير نظيفة ولا يوجد بها مناديل أو صابون.", "مبنى الهندسة، الدور الثاني"],
  ["cat-net", "انقطاع الإنترنت في السكن الطلابي", "الإنترنت مقطوع في السكن الطلابي منذ يومين ولا نستطيع حضور المحاضرات الإلكترونية.", "السكن الطلابي، مبنى 2"],
];

const RESOLUTION_TEXT: Record<string, string[]> = {
  "dep-maint": [
    "Technician replaced the faulty compressor capacitor and recharged the gas. Unit tested for 2 hours.",
    "Damaged part replaced and checked by the Maintenance team. Area is safe to use.",
    "Electrical circuit inspected, burnt breaker replaced and all sockets tested.",
  ],
  "dep-it": [
    "Access point in the affected floor was replaced and firmware updated. Signal tested in all rooms.",
    "Projector lamp and HDMI cable replaced; tested with Windows and macOS laptops.",
    "Authentication server cache cleared and student accounts re-synchronised.",
  ],
  "dep-fac": ["Area deep-cleaned, supplies refilled and cleaning schedule increased to twice daily."],
  "dep-caf": ["Cafeteria contractor notified; price list corrected and new microwave installed."],
  "dep-aa": ["Timetable corrected and the new version published on the portal."],
  "dep-lib": ["Ten additional copies ordered; three e-book licenses activated for immediate use."],
  "dep-sa": ["Issue discussed with the student and handled by Student Affairs."],
  "dep-sec": ["Security patrol schedule updated for the area."],
};

const NOTES = [
  "Visited the location and confirmed the problem. Spare part requested from stores.",
  "Waiting for the supplier to deliver the replacement part (expected within 2 days).",
  "Coordinated with the building supervisor to access the room after lectures.",
  "Temporary fix applied; permanent repair scheduled.",
];

export function buildSeed(): DB {
  const rand = mulberry32(20261206);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const now = Date.now();
  const H = 3600 * 1000;
  const D = 24 * H;
  const iso = (t: number) => new Date(t).toISOString();

  const departments: Department[] = DEPTS.map(([id, en, ar]) => ({
    id,
    name_en: en,
    name_ar: ar,
    is_active: true,
    created_at: iso(now - 400 * D),
  }));
  const categories: Category[] = CATS.map(([id, en, ar, dep]) => ({
    id,
    name_en: en,
    name_ar: ar,
    default_department_id: dep,
    is_active: true,
  }));

  const mkUser = (
    id: string,
    login: string,
    name: string,
    role: number,
    dep: string | null,
    extra: Partial<User> = {}
  ): User => ({
    id,
    login_id: login,
    full_name: name,
    password: DEMO_PASSWORD,
    role_id: role,
    department_id: dep,
    status: "ACTIVE",
    preferred_language: "en",
    failed_login_count: 0,
    locked_until: null,
    must_change_password: false,
    created_at: iso(now - 300 * D),
    last_login_at: iso(now - Math.floor(rand() * 5) * D - 3 * H),
    ...extra,
  });

  const users: User[] = [
    mkUser("u-stu-1", "20231045", "Sara Ahmed", 1, null),
    mkUser("u-stu-2", "20221187", "Mohamed Hassan", 1, null),
    mkUser("u-stu-3", "20231302", "Ali Mahmoud", 1, null),
    mkUser("u-stu-4", "20240119", "Fatima Al-Zahraa", 1, null, { preferred_language: "ar" }),
    mkUser("u-stu-5", "20220876", "John Peterson", 1, null),
    mkUser("u-stu-6", "20230551", "Emily Carter", 1, null),
    mkUser("u-stu-7", "20241033", "Youssef Ibrahim", 1, null),
    mkUser("u-stu-8", "20210764", "Layla Mostafa", 1, null, { status: "INACTIVE" }),
    mkUser("u-stf-1", "STF-1001", "Omar Khaled", 2, "dep-maint"),
    mkUser("u-stf-2", "STF-1002", "Hana Saleh", 2, "dep-it"),
    mkUser("u-stf-3", "STF-1003", "Karim Fathy", 2, "dep-fac"),
    mkUser("u-stf-4", "STF-1004", "Michael Brown", 2, "dep-maint"),
    mkUser("u-stf-5", "STF-1005", "Reem Adel", 2, "dep-lib"),
    mkUser("u-adm-1", "ADM-0001", "Dr. Nadia Hassan", 3, null),
    mkUser("u-adm-2", "ADM-0002", "Ahmed Samir", 3, null),
  ];
  const students = users.filter((u) => u.role_id === 1 && u.status === "ACTIVE");
  const staffByDept = (dep: string) =>
    users.filter((u) => u.role_id === 2 && u.department_id === dep);

  const userPermissions: UserPermission[] = [
    { id: "up-1", user_id: "u-adm-1", permission_code: "MANAGE_PERMISSIONS", granted_by: "u-adm-1", granted_at: iso(now - 365 * D), revoked_at: null },
    { id: "up-2", user_id: "u-adm-1", permission_code: "VIEW_ANONYMOUS_IDENTITY", granted_by: "u-adm-1", granted_at: iso(now - 365 * D), revoked_at: null },
  ];

  const complaints: Complaint[] = [];
  const attachments: Attachment[] = [];
  const history: HistoryEntry[] = [];
  const assignments: Assignment[] = [];
  const notes: ProgressNote[] = [];
  const resolutions: Resolution[] = [];
  const reopenings: ReopeningRequest[] = [];
  const feedback: Feedback[] = [];
  const notifications: Notification[] = [];
  const audit: AuditLog[] = [];

  // Distribution over all 8 statuses (60 complaints).
  const plan: Status[] = [];
  const counts: [Status, number][] = [
    ["SUBMITTED", 8],
    ["UNDER_REVIEW", 6],
    ["ASSIGNED", 7],
    ["IN_PROGRESS", 9],
    ["RESOLVED", 10],
    ["CLOSED", 12],
    ["REJECTED", 4],
    ["REOPENING_REQUESTED", 4],
  ];
  counts.forEach(([s, n]) => {
    for (let i = 0; i < n; i++) plan.push(s);
  });
  // shuffle deterministically
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }

  const saraGot = new Set<Status>();
  const STATUS_LABEL: Record<Status, [string, string]> = {
    SUBMITTED: ["Submitted", "مُقدَّمة"],
    UNDER_REVIEW: ["Under Review", "قيد المراجعة"],
    ASSIGNED: ["Assigned", "مُسنَدة"],
    IN_PROGRESS: ["In Progress", "قيد التنفيذ"],
    RESOLVED: ["Resolved", "تم الحل"],
    CLOSED: ["Closed", "مغلقة"],
    REJECTED: ["Rejected", "مرفوضة"],
    REOPENING_REQUESTED: ["Reopening Requested", "طلب إعادة فتح"],
  };

  let no = 366;
  // Older complaints first so numbers grow with time.
  const ages = plan.map(() => 0);
  plan.forEach((s, i) => {
    const base =
      s === "SUBMITTED" ? 0.2 + rand() * 2.5
      : s === "UNDER_REVIEW" ? 1 + rand() * 4
      : s === "ASSIGNED" ? 2 + rand() * 6
      : s === "IN_PROGRESS" ? 3 + rand() * 9
      : s === "RESOLVED" ? 4 + rand() * 18
      : s === "REOPENING_REQUESTED" ? 6 + rand() * 8
      : s === "REJECTED" ? 3 + rand() * 30
      : 15 + rand() * 75;
    ages[i] = base;
  });
  const order = plan.map((_, i) => i).sort((a, b) => ages[b] - ages[a]);

  order.forEach((idx, k) => {
    const status = plan[idx];
    const tpl = TEMPLATES[(k * 7 + Math.floor(rand() * 5)) % TEMPLATES.length];
    let studentId: string;
    if (!saraGot.has(status)) {
      saraGot.add(status);
      studentId = "u-stu-1";
    } else {
      studentId = rand() < 0.15 ? "u-stu-1" : pick(students).id;
    }
    const id = `c-${String(no).padStart(6, "0")}`;
    const submittedAt = now - ages[idx] * D;
    let t = submittedAt;
    const anonymous = rand() < 0.22;
    const c: Complaint = {
      id,
      complaint_no: `CC-2026-${String(no).padStart(6, "0")}`,
      title: tpl[1],
      description: tpl[2],
      location: tpl[3],
      category_id: tpl[0],
      status: "SUBMITTED",
      is_anonymous: anonymous,
      submitted_at: iso(submittedAt),
      updated_at: iso(submittedAt),
      student_id: studentId,
    };
    no++;
    complaints.push(c);

    const nAtt = rand() < 0.65 ? 1 + Math.floor(rand() * 2) : 0;
    for (let a = 0; a < nAtt; a++) {
      attachments.push({
        id: `att-${id}-${a}`,
        complaint_id: id,
        url: placeholderImage(`${CATS.find((x) => x[0] === tpl[0])![1]} — photo ${a + 1}`, (no * 37 + a * 90) % 360),
        mime_type: a % 2 ? "image/png" : "image/jpeg",
        size_bytes: 400000 + Math.floor(rand() * 2500000),
        uploaded_at: iso(submittedAt),
      });
    }

    const hist = (prev: Status | null, next: Status, by: string | null, details: string | null, code: string) => {
      history.push({
        id: `h-${history.length + 1}`,
        complaint_id: id,
        previous_status: prev,
        new_status: next,
        changed_by: by,
        details,
        changed_at: iso(t),
        transition: code,
      });
      c.status = next;
      c.updated_at = iso(t);
      if (by !== studentId) {
        notifications.push({
          id: `n-${notifications.length + 1}`,
          user_id: studentId,
          complaint_id: id,
          type: "STATUS_CHANGED",
          message_en: `Your complaint ${c.complaint_no} is now "${STATUS_LABEL[next][0]}".`,
          message_ar: `أصبحت حالة شكواك ${c.complaint_no} "${STATUS_LABEL[next][1]}".`,
          is_read: rand() < 0.75 || t < now - 5 * D,
          created_at: iso(t),
          read_at: null,
        });
      }
    };
    const step = (maxHours: number) => {
      const remaining = now - t;
      t += Math.min(remaining * 0.4, (1 + rand() * maxHours) * H);
    };

    hist(null, "SUBMITTED", studentId, null, "T-01");
    notifications.push({
      id: `n-${notifications.length + 1}`,
      user_id: "u-adm-1",
      complaint_id: id,
      type: "NEW_COMPLAINT",
      message_en: `New complaint ${c.complaint_no} was submitted.`,
      message_ar: `تم تقديم شكوى جديدة ${c.complaint_no}.`,
      is_read: status !== "SUBMITTED",
      created_at: iso(t),
      read_at: null,
    });
    if (status === "SUBMITTED") return;

    if (status === "REJECTED" && rand() < 0.5) {
      step(20);
      hist("SUBMITTED", "REJECTED", "u-adm-2", "Duplicate of an existing complaint about the same issue.", "T-03");
      return;
    }
    step(20);
    hist("SUBMITTED", "UNDER_REVIEW", pick(["u-adm-1", "u-adm-2"]), null, "T-02");
    if (status === "UNDER_REVIEW") return;
    if (status === "REJECTED") {
      step(20);
      hist("UNDER_REVIEW", "REJECTED", "u-adm-1", "Out of scope: this issue is handled by the external housing provider.", "T-05");
      return;
    }

    const dep = categories.find((x) => x.id === c.category_id)!.default_department_id!;
    step(10);
    assignments.push({
      id: `as-${assignments.length + 1}`,
      complaint_id: id,
      department_id: dep,
      assigned_by: "u-adm-1",
      reason: null,
      is_current: true,
      assigned_at: iso(t),
    });
    hist("UNDER_REVIEW", "ASSIGNED", "u-adm-1", `Assigned to ${DEPTS.find((d) => d[0] === dep)![1]}`, "T-04");
    const deptStaff = staffByDept(dep);
    deptStaff.forEach((s) =>
      notifications.push({
        id: `n-${notifications.length + 1}`,
        user_id: s.id,
        complaint_id: id,
        type: "COMPLAINT_ASSIGNED",
        message_en: `Complaint ${c.complaint_no} was assigned to your department.`,
        message_ar: `تم إسناد الشكوى ${c.complaint_no} إلى قسمك.`,
        is_read: status !== "ASSIGNED",
        created_at: iso(t),
        read_at: null,
      })
    );
    if (status === "ASSIGNED") return;

    const staff = deptStaff[0]?.id ?? "u-stf-1";
    step(24);
    hist("ASSIGNED", "IN_PROGRESS", staff, null, "T-06");
    if (rand() < 0.8) {
      step(6);
      notes.push({ id: `pn-${notes.length + 1}`, complaint_id: id, author_id: staff, note_text: pick(NOTES), created_at: iso(t) });
    }
    if (status === "IN_PROGRESS") return;

    step(30);
    // Resolved complaints: make sure a good share is within the 14-day window
    const res: Resolution = {
      id: `r-${resolutions.length + 1}`,
      complaint_id: id,
      resolution_no: 1,
      resolved_by: staff,
      summary: pick(RESOLUTION_TEXT[dep] ?? RESOLUTION_TEXT["dep-maint"]),
      resolved_at: iso(t),
    };
    resolutions.push(res);
    hist("IN_PROGRESS", "RESOLVED", staff, res.summary, "T-09");
    if (status === "RESOLVED") {
      if (rand() < 0.4)
        feedback.push({ id: `f-${feedback.length + 1}`, resolution_id: res.id, complaint_id: id, rating: 3 + Math.floor(rand() * 3), comment: pick(["Fixed quickly, thank you!", "Works now.", null, "Took longer than expected but OK."]), submitted_at: iso(t + 2 * H) });
      return;
    }
    if (status === "REOPENING_REQUESTED") {
      step(20);
      reopenings.push({
        id: `ro-${reopenings.length + 1}`,
        complaint_id: id,
        requested_by: studentId,
        reason: pick([
          "The problem came back after two days. The same issue is happening again.",
          "The fix did not work; the device is still not functioning properly.",
          "Only part of the issue was fixed — the second unit is still broken.",
        ]),
        status: "PENDING",
        requested_at: iso(t),
        decided_by: null,
        decided_at: null,
        decision_reason: null,
      });
      hist("RESOLVED", "REOPENING_REQUESTED", studentId, "Student requested reopening", "T-11");
      notifications.push({
        id: `n-${notifications.length + 1}`,
        user_id: "u-adm-1",
        complaint_id: id,
        type: "REOPENING_REQUESTED",
        message_en: `Reopening requested for ${c.complaint_no}.`,
        message_ar: `طلب إعادة فتح للشكوى ${c.complaint_no}.`,
        is_read: false,
        created_at: iso(t),
        read_at: null,
      });
      return;
    }
    // CLOSED
    if (rand() < 0.65)
      feedback.push({ id: `f-${feedback.length + 1}`, resolution_id: res.id, complaint_id: id, rating: 1 + Math.floor(rand() * 5), comment: pick(["Excellent service.", "Good, but communication could be better.", null, "Problem solved, thanks to the team.", "Not satisfied, it took two weeks."]), submitted_at: iso(t + 3 * H) });
    step(48);
    hist("RESOLVED", "CLOSED", "u-adm-1", null, "T-10");
    if (rand() < 0.25) {
      step(24);
      const rr: ReopeningRequest = {
        id: `ro-${reopenings.length + 1}`,
        complaint_id: id,
        requested_by: studentId,
        reason: "The issue appeared again the following week.",
        status: "REJECTED",
        requested_at: iso(t),
        decided_by: "u-adm-1",
        decided_at: iso(t + 5 * H),
        decision_reason: "Inspection shows the reported item works; the new issue is unrelated — please submit a new complaint.",
      };
      reopenings.push(rr);
      hist("CLOSED", "REOPENING_REQUESTED", studentId, "Student requested reopening", "T-12");
      t += 5 * H;
      hist("REOPENING_REQUESTED", "CLOSED", "u-adm-1", rr.decision_reason, "T-14");
    }
  });

  // Login audit records + one identity-access example
  for (let i = 0; i < 14; i++) {
    const u = pick(users);
    const ok = rand() < 0.8;
    audit.push({
      id: `al-${i + 1}`,
      event_type: ok ? "LOGIN_SUCCESS" : "LOGIN_FAILURE",
      actor_user_id: u.id,
      complaint_id: null,
      outcome: ok ? "SUCCESS" : "FAILURE",
      justification: null,
      ip_address: `10.20.${Math.floor(rand() * 40)}.${Math.floor(rand() * 250)}`,
      details: ok ? null : "Wrong password",
      created_at: iso(now - rand() * 10 * D),
    });
  }
  const anonC = complaints.find((c) => c.is_anonymous && c.status === "CLOSED");
  if (anonC)
    audit.push({
      id: "al-99",
      event_type: "ANON_IDENTITY_ACCESS",
      actor_user_id: "u-adm-1",
      complaint_id: anonC.id,
      outcome: "SUCCESS",
      justification: "Student reported harassment in the complaint text; Student Affairs needs to contact the student.",
      ip_address: "10.20.3.14",
      details: null,
      created_at: iso(now - 9 * D),
    });
  audit.push({
    id: "al-100",
    event_type: "ANON_IDENTITY_ACCESS",
    actor_user_id: "u-adm-2",
    complaint_id: anonC?.id ?? null,
    outcome: "DENIED",
    justification: "Need to follow up with the submitter.",
    ip_address: "10.20.7.88",
    details: "Missing permission VIEW_ANONYMOUS_IDENTITY",
    created_at: iso(now - 6 * D),
  });
  audit.sort((a, b) => b.created_at.localeCompare(a.created_at));

  return {
    version: DB_VERSION,
    seq: 1000,
    roles: [
      { id: 1, name: "STUDENT" },
      { id: 2, name: "DEPARTMENT_STAFF" },
      { id: 3, name: "ADMIN" },
    ],
    departments,
    categories,
    users,
    userPermissions,
    complaints,
    attachments,
    history,
    assignments,
    notes,
    resolutions,
    reopenings,
    feedback,
    notifications,
    audit,
  };
}
