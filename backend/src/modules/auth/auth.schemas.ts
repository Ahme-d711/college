import { z } from "zod";

export const loginSchema = z.object({
  loginId: z.string().trim().min(1, "Login ID is required").max(30),
  password: z.string().min(1, "Password is required"),
  portal: z.enum(["STUDENT", "DEPARTMENT_STAFF", "ADMIN"]),
});

// NFR-05: at least 8 chars with upper, lower, digit and symbol
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Needs an uppercase letter")
      .regex(/[a-z]/, "Needs a lowercase letter")
      .regex(/\d/, "Needs a digit")
      .regex(/[^A-Za-z0-9]/, "Needs a symbol"),
  })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "Must differ from the current password" });
