import { query } from "../db/pool.js";

export async function audit(entry: {
  eventType: string;
  actorUserId: string | null;
  outcome: "SUCCESS" | "FAILURE" | "DENIED";
  ip?: string;
  details?: Record<string, unknown>;
}) {
  await query(
    `INSERT INTO audit_logs (event_type, actor_user_id, outcome, ip_address, details) VALUES ($1, $2, $3, $4, $5)`,
    [entry.eventType, entry.actorUserId, entry.outcome, entry.ip ?? null, entry.details ?? null]
  );
}
