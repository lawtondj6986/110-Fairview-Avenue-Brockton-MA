"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { audit } from "./audit";
import { db } from "./db";
import { sendEmail } from "./email";
import { hashPassword } from "./password";
import { rateLimit } from "./rate-limit";
import { clientIp } from "./request";
import { getCurrentUser } from "./session";
import { SITE, appUrl } from "./site";
import { consumeToken, issueToken } from "./tokens";
import { type FormState, emailSchema, fieldErrors, nameSchema, passwordSchema } from "./validation";

/** Only same-site relative paths are accepted as post-login destinations. */
function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  return next;
}

async function sendVerification(user: { id: string; email: string; name: string }) {
  const token = await issueToken(user.id, "EMAIL_VERIFY");
  await sendEmail({
    to: user.email,
    subject: `Confirm your email — ${SITE.name}`,
    text: `${user.name},\n\nConfirm your email address to view your requests online:\n\n${appUrl(`/verify-email?token=${token}`)}\n\nThis link expires in 24 hours. If you did not create an account, ignore this message.\n\n— ${SITE.name}`,
  });
}

const registerSchema = z
  .object({ name: nameSchema, email: emailSchema, password: passwordSchema, confirm: z.string(), ageConfirmed: z.literal(true, { error: "You must confirm your age." }) })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match." });

export async function registerAction(formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "") !== "") return { ok: true, message: "Check your email." };
  const ip = await clientIp();
  if (!(await rateLimit(`register:ip:${ip}`, 5, 60 * 60)).ok)
    return { ok: false, message: "Too many attempts. Please try again later." };

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
    ageConfirmed: formData.get("ageConfirmed") === "on",
  });
  if (!parsed.success) return { ok: false, message: "Please correct the following:", errors: fieldErrors(parsed.error) };
  const { name, email, password } = parsed.data;

  // Same response whether or not the address is already registered, so the
  // form cannot be used to discover who has an account.
  const done: FormState = { ok: true, message: "Account created. Check your email for a confirmation link, then sign in." };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    await sendEmail({
      to: email,
      subject: `Account already exists — ${SITE.name}`,
      text: `Someone tried to create an account with this email address, but one already exists.\n\nIf this was you, sign in or reset your password:\n${appUrl("/forgot-password")}\n\nIf not, no action is needed.\n\n— ${SITE.name}`,
    });
    return done;
  }

  const user = await db.user.create({ data: { name, email, passwordHash: await hashPassword(password), role: "CUSTOMER" } });
  await audit({ actor: user, action: "auth.registered", entityType: "User", entityId: user.id, ip });
  await sendVerification(user);
  return done;
}

export async function loginAction(formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? "") || null);
  if (!email || !password) return { ok: false, message: "Enter your email and password." };

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (err) {
    if (err instanceof AuthError) return { ok: false, message: "Invalid email or password, or the account is temporarily locked." };
    throw err;
  }
  const user = await db.user.findUnique({ where: { email }, select: { role: true } });
  const staff = user?.role === "STAFF" || user?.role === "ADMIN";
  redirect(next && (staff || !next.startsWith("/command")) ? next : staff ? "/command" : "/account");
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser();
  if (user) await audit({ actor: user, action: "auth.logout", entityType: "User", entityId: user.id });
  await signOut({ redirectTo: "/" });
}

export async function resendVerificationAction(): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in first." };
  if (user.emailVerifiedAt) return { ok: true, message: "Your email is already confirmed." };
  if (!(await rateLimit(`verify:user:${user.id}`, 3, 60 * 60)).ok)
    return { ok: false, message: "A link was sent recently. Check your inbox or try again later." };
  await sendVerification(user);
  return { ok: true, message: "Confirmation link sent." };
}

export async function verifyEmailAction(formData: FormData): Promise<FormState> {
  const userId = await consumeToken(String(formData.get("token") ?? ""), "EMAIL_VERIFY");
  if (!userId) return { ok: false, message: "This link is invalid or has expired. Sign in and request a new one from your account." };
  const user = await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  // Ownership of the address is now proven: attach any earlier guest requests.
  await db.customer.upsert({
    where: { email: user.email },
    create: { email: user.email, name: user.name, userId: user.id },
    update: { userId: user.id },
  });
  await audit({ actor: user, action: "auth.email_verified", entityType: "User", entityId: user.id });
  return { ok: true, message: "Email confirmed. You can now view your requests in your account." };
}

export async function forgotPasswordAction(formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  const done: FormState = { ok: true, message: "If an account exists for that address, a reset link is on its way." };
  if (!(await rateLimit(`forgot:ip:${ip}`, 5, 60 * 60)).ok) return done;
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };
  const user = await db.user.findUnique({ where: { email: parsed.data } });
  if (user?.active) {
    const token = await issueToken(user.id, "PASSWORD_RESET");
    await sendEmail({
      to: user.email,
      subject: `Password reset — ${SITE.name}`,
      text: `A password reset was requested for your account.\n\n${appUrl(`/reset-password?token=${token}`)}\n\nThis link expires in 60 minutes and can be used once. If you did not request it, ignore this message.\n\n— ${SITE.name}`,
    });
    await audit({ actor: user, action: "auth.password_reset_requested", entityType: "User", entityId: user.id, ip });
  }
  return done;
}

export async function resetPasswordAction(formData: FormData): Promise<FormState> {
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { ok: false, message: password.error.issues[0]?.message ?? "Invalid password." };
  if (formData.get("password") !== formData.get("confirm")) return { ok: false, message: "Passwords do not match." };
  const userId = await consumeToken(String(formData.get("token") ?? ""), "PASSWORD_RESET");
  if (!userId) return { ok: false, message: "This link is invalid or has expired. Request a new one." };
  const user = await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(password.data),
      sessionVersion: { increment: 1 }, // signs out every existing session
      failedLogins: 0,
      lockedUntil: null,
    },
  });
  await audit({ actor: user, action: "auth.password_reset", entityType: "User", entityId: user.id });
  return { ok: true, message: "Password updated. You can now sign in." };
}
