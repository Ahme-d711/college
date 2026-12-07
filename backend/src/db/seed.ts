import bcrypt from "bcryptjs";
import { pool } from "./pool.js";

/** Demo accounts — same login IDs as the frontend demo. Password for all: Demo@123 */
const PASSWORD = "Demo@123";

const client = await pool.connect();
try {
  await client.query("BEGIN");
  const dep = await client.query<{ id: string }>(
    `INSERT INTO departments (name_en, name_ar) VALUES ('Maintenance', 'الصيانة')
     ON CONFLICT (name_en) DO UPDATE SET name_en = EXCLUDED.name_en RETURNING id`
  );
  const hash = await bcrypt.hash(PASSWORD, 12);
  const users: [string, string, number, string | null][] = [
    ["20231045", "Sara Ahmed", 1, null],
    ["STF-1001", "Omar Khaled", 2, dep.rows[0].id],
    ["ADM-0001", "Dr. Nadia Hassan", 3, null],
    ["ADM-0002", "Ahmed Samir", 3, null],
  ];
  for (const [login, name, role, depId] of users) {
    await client.query(
      `INSERT INTO users (login_id, full_name, password_hash, role_id, department_id, must_change_password)
       VALUES ($1, $2, $3, $4, $5, FALSE) ON CONFLICT (login_id) DO NOTHING`,
      [login, name, hash, role, depId]
    );
  }
  // ADM-0001 holds both dedicated permissions
  await client.query(
    `INSERT INTO user_permissions (user_id, permission_id, granted_by)
     SELECT u.id, p.id, u.id FROM users u CROSS JOIN permissions p
     WHERE u.login_id = 'ADM-0001' ON CONFLICT DO NOTHING`
  );
  await client.query("COMMIT");
  console.log(`Seeded ${users.length} demo users (password: ${PASSWORD}).`);
} catch (e) {
  await client.query("ROLLBACK");
  throw e;
} finally {
  client.release();
  await pool.end();
}
