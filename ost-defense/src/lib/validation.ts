import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);

export const nameSchema = z.string().trim().min(2, "Enter your full name.").max(120);

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .refine((v) => v === "" || v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number.");

/**
 * Length over composition, per NIST SP 800-63B: 12+ characters, no forced
 * symbol rules, and a short denylist of the passwords attackers try first.
 */
const COMMON = new Set(["password1234", "123456789012", "qwertyuiopas", "passwordpassword", "letmein12345"]);
export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(200)
  .refine((v) => !COMMON.has(v.toLowerCase()), "That password is too common.");

export const licenseTypeSchema = z.enum(["LTC", "FID", "NONE", "OUT_OF_STATE", "LAW_ENFORCEMENT"]);

export const leadFormSchema = z.object({
  type: z.enum(["HOLD", "INQUIRY", "CONTACT", "APPOINTMENT", "SPECIAL_ORDER", "TRADE_IN"]),
  productId: z.string().max(40).optional(),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  declaredLicense: licenseTypeSchema.optional(),
  preferredContact: z.enum(["email", "phone"]).default("email"),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().max(4000),
  attestedAge: z.boolean(),
  attestedInPerson: z.boolean(),
});

export type LeadFormInput = z.infer<typeof leadFormSchema>;

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Echo of submitted values so a failed form keeps what the user typed. */
  values?: Record<string, string>;
  reference?: string;
};

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

export function formValues(fd: FormData, omit: string[] = ["password", "confirm", "current"]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === "string" && !omit.includes(k) && !k.startsWith("$")) out[k] = v;
  }
  return out;
}
