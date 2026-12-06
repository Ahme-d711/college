export type RoleName = "STUDENT" | "DEPARTMENT_STAFF" | "ADMIN";

export const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED",
  "REOPENING_REQUESTED",
] as const;
export type Status = (typeof STATUSES)[number];

export type PermissionCode =
  | "VIEW_ANONYMOUS_IDENTITY"
  | "MANAGE_PERMISSIONS";

export interface Role {
  id: number;
  name: RoleName;
}

export interface Department {
  id: string;
  name_en: string;
  name_ar: string;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name_en: string;
  name_ar: string;
  default_department_id: string | null;
  is_active: boolean;
}

export interface User {
  id: string;
  login_id: string;
  full_name: string;
  password: string; // demo only — a real backend stores password_hash
  role_id: number;
  department_id: string | null;
  status: "ACTIVE" | "INACTIVE";
  preferred_language: "en" | "ar";
  failed_login_count: number;
  locked_until: string | null;
  must_change_password: boolean;
  created_at: string;
  last_login_at: string | null;
  email?: string;
}

export interface UserPermission {
  id: string;
  user_id: string;
  permission_code: PermissionCode;
  granted_by: string;
  granted_at: string;
  revoked_at: string | null;
}

export interface Attachment {
  id: string;
  complaint_id: string;
  url: string;
  mime_type: "image/jpeg" | "image/png";
  size_bytes: number;
  uploaded_at: string;
}

export interface Complaint {
  id: string;
  complaint_no: string;
  title: string;
  description: string;
  location: string;
  category_id: string;
  status: Status;
  is_anonymous: boolean;
  submitted_at: string;
  updated_at: string;
  student_id: string; // ComplaintSubmitters link (encrypted at rest on the server)
}

export interface HistoryEntry {
  id: string;
  complaint_id: string;
  previous_status: Status | null;
  new_status: Status;
  changed_by: string | null;
  details: string | null;
  changed_at: string;
  transition: string;
}

export interface Assignment {
  id: string;
  complaint_id: string;
  department_id: string;
  assigned_by: string;
  reason: string | null;
  is_current: boolean;
  assigned_at: string;
}

export interface ProgressNote {
  id: string;
  complaint_id: string;
  author_id: string;
  note_text: string;
  created_at: string;
}

export interface Resolution {
  id: string;
  complaint_id: string;
  resolution_no: number;
  resolved_by: string;
  summary: string;
  resolved_at: string;
}

export interface ReopeningRequest {
  id: string;
  complaint_id: string;
  requested_by: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requested_at: string;
  decided_by: string | null;
  decided_at: string | null;
  decision_reason: string | null;
}

export interface Feedback {
  id: string;
  resolution_id: string;
  complaint_id: string;
  rating: number;
  comment: string | null;
  submitted_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  complaint_id: string | null;
  type: string;
  message_en: string;
  message_ar: string;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
}

export interface AuditLog {
  id: string;
  event_type:
    | "LOGIN_SUCCESS"
    | "LOGIN_FAILURE"
    | "ANON_IDENTITY_ACCESS"
    | "PERMISSION_GRANTED"
    | "PERMISSION_REVOKED";
  actor_user_id: string | null;
  complaint_id: string | null;
  outcome: "SUCCESS" | "DENIED" | "FAILURE";
  justification: string | null;
  ip_address: string | null;
  details: string | null;
  created_at: string;
}

export interface DB {
  version: number;
  seq: number;
  roles: Role[];
  departments: Department[];
  categories: Category[];
  users: User[];
  userPermissions: UserPermission[];
  complaints: Complaint[];
  attachments: Attachment[];
  history: HistoryEntry[];
  assignments: Assignment[];
  notes: ProgressNote[];
  resolutions: Resolution[];
  reopenings: ReopeningRequest[];
  feedback: Feedback[];
  notifications: Notification[];
  audit: AuditLog[];
}

export interface SessionUser {
  id: string;
  login_id: string;
  full_name: string;
  role: RoleName;
  department_id: string | null;
  permissions: PermissionCode[];
  must_change_password: boolean;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ComplaintView extends Complaint {
  category_en: string;
  category_ar: string;
  department_id: string | null;
  department_en: string | null;
  department_ar: string | null;
  submitter_name: string | null; // null => Anonymous (masked)
  submitter_masked: boolean;
  attachment_count: number;
}

export interface HistoryView extends HistoryEntry {
  actor_name: string;
}

export interface ComplaintDetail extends ComplaintView {
  attachments: Attachment[];
  history: HistoryView[];
  assignments: (Assignment & { department_en: string; department_ar: string; assigned_by_name: string })[];
  notes: (ProgressNote & { author_name: string })[];
  resolutions: (Resolution & { resolved_by_name: string })[];
  reopenings: (ReopeningRequest & { decided_by_name: string | null })[];
  feedback: Feedback | null;
  reopen_eligibility: { eligible: boolean; reason: string | null; deadline: string | null };
  can_reveal_identity: boolean;
}
