import type { RoleName, Status } from "./types";

/** SRS Table 17-2 — the only valid status transitions (BR-20, FR-42). */
export interface Transition {
  code: string;
  from: Status | null;
  to: Status;
  role: RoleName;
  action: TransitionAction;
  requires: "none" | "reason" | "department" | "department+reason" | "resolution";
}

export type TransitionAction =
  | "submit"
  | "startReview"
  | "reject"
  | "assign"
  | "reassign"
  | "startProgress"
  | "resolve"
  | "close"
  | "requestReopen"
  | "approveReopen"
  | "rejectReopen";

export const TRANSITIONS: Transition[] = [
  { code: "T-01", from: null, to: "SUBMITTED", role: "STUDENT", action: "submit", requires: "none" },
  { code: "T-02", from: "SUBMITTED", to: "UNDER_REVIEW", role: "ADMIN", action: "startReview", requires: "none" },
  { code: "T-03", from: "SUBMITTED", to: "REJECTED", role: "ADMIN", action: "reject", requires: "reason" },
  { code: "T-04", from: "UNDER_REVIEW", to: "ASSIGNED", role: "ADMIN", action: "assign", requires: "department" },
  { code: "T-05", from: "UNDER_REVIEW", to: "REJECTED", role: "ADMIN", action: "reject", requires: "reason" },
  { code: "T-06", from: "ASSIGNED", to: "IN_PROGRESS", role: "DEPARTMENT_STAFF", action: "startProgress", requires: "none" },
  { code: "T-07", from: "ASSIGNED", to: "ASSIGNED", role: "ADMIN", action: "reassign", requires: "department+reason" },
  { code: "T-08", from: "IN_PROGRESS", to: "ASSIGNED", role: "ADMIN", action: "reassign", requires: "department+reason" },
  { code: "T-09", from: "IN_PROGRESS", to: "RESOLVED", role: "DEPARTMENT_STAFF", action: "resolve", requires: "resolution" },
  { code: "T-10", from: "RESOLVED", to: "CLOSED", role: "ADMIN", action: "close", requires: "none" },
  { code: "T-11", from: "RESOLVED", to: "REOPENING_REQUESTED", role: "STUDENT", action: "requestReopen", requires: "reason" },
  { code: "T-12", from: "CLOSED", to: "REOPENING_REQUESTED", role: "STUDENT", action: "requestReopen", requires: "reason" },
  { code: "T-13", from: "REOPENING_REQUESTED", to: "UNDER_REVIEW", role: "ADMIN", action: "approveReopen", requires: "none" },
  { code: "T-14", from: "REOPENING_REQUESTED", to: "CLOSED", role: "ADMIN", action: "rejectReopen", requires: "reason" },
];

export function findTransition(from: Status, action: TransitionAction): Transition | undefined {
  return TRANSITIONS.find((t) => t.from === from && t.action === action);
}

export function allowedActions(from: Status, role: RoleName): TransitionAction[] {
  return TRANSITIONS.filter((t) => t.from === from && t.role === role).map((t) => t.action);
}

export const REOPEN_WINDOW_DAYS = 14;

export const STATUS_COLORS: Record<Status, string> = {
  SUBMITTED: "#6B7A90",
  UNDER_REVIEW: "#7B4FBF",
  ASSIGNED: "#2F6FDE",
  IN_PROGRESS: "#D98E04",
  RESOLVED: "#2E9E5B",
  REOPENING_REQUESTED: "#E0662A",
  CLOSED: "#3E4C5E",
  REJECTED: "#C0392B",
};
