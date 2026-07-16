"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/lib/session";
import {
  DEFAULT_SUBADMIN_CAPABILITIES,
  DELEGATABLE_CAPABILITIES,
  sanitizeCapabilities,
} from "@/lib/admin/permissions";

// Sub-admin management — owner only (gated by the "team" capability). Sub-admins
// are always created with role SUBADMIN; the OWNER role is reserved for the
// account seeded from ADMIN_EMAIL and is never mintable or removable from here.
// Each sub-admin's `capabilities` is the owner-tailored allow-list of sections.

export type TeamActionState = { error?: string; ok?: string };

// Read the checked capability boxes off a form, keeping only real, delegatable
// ones. `hasCapsField` marks that the form actually submitted the checklist, so
// we can tell "unchecked everything" (→ []) apart from "no checklist present"
// (→ fall back to the default set), which matters for the create form.
function capabilitiesFromForm(formData: FormData): string[] {
  return DELEGATABLE_CAPABILITIES.filter(
    (c) => formData.get(`cap.${c}`) === "on",
  );
}

const createSchema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z
    .string()
    .min(10, "Use at least 10 characters.")
    .max(200, "That password is too long."),
});

export async function createSubAdmin(
  _prev: TeamActionState | undefined,
  formData: FormData,
): Promise<TeamActionState> {
  await requireCapability("team");
  const parsed = createSchema.safeParse({
    name: String(formData.get("name") || "") || undefined,
    email: String(formData.get("email") || ""),
    password: String(formData.get("password") || ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the details." };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) return { error: "An admin with that email already exists." };

  // The create form always submits the checklist; if somehow absent, fall back
  // to the day-to-day default so a new sub-admin is never created with nothing.
  const hasChecklist = formData.has("cap.present");
  const capabilities = hasChecklist
    ? sanitizeCapabilities(capabilitiesFromForm(formData))
    : [...DEFAULT_SUBADMIN_CAPABILITIES];

  await prisma.adminUser.create({
    data: {
      email,
      name: name || null,
      passwordHash: await bcrypt.hash(password, 12),
      role: "SUBADMIN",
      capabilities,
    },
  });
  revalidatePath("/admin/team");
  return { ok: `Added ${email}.` };
}

// Update which admin sections a sub-admin can reach. Owners are never touched
// (their access is total and not stored as capabilities).
export async function updateSubAdminCapabilities(
  id: string,
  formData: FormData,
) {
  await requireCapability("team");
  const capabilities = sanitizeCapabilities(capabilitiesFromForm(formData));
  await prisma.adminUser.updateMany({
    where: { id, role: "SUBADMIN" },
    data: { capabilities },
  });
  revalidatePath("/admin/team");
}

// Only sub-admins are removable — owners can never be deleted from the UI.
export async function deleteSubAdmin(id: string) {
  await requireCapability("team");
  await prisma.adminUser.deleteMany({ where: { id, role: "SUBADMIN" } });
  revalidatePath("/admin/team");
}

const resetSchema = z.object({
  id: z.string().min(1),
  password: z
    .string()
    .min(10, "Use at least 10 characters.")
    .max(200, "That password is too long."),
});

export async function resetSubAdminPassword(
  _prev: TeamActionState | undefined,
  formData: FormData,
): Promise<TeamActionState> {
  await requireCapability("team");
  const parsed = resetSchema.safeParse({
    id: String(formData.get("id") || ""),
    password: String(formData.get("password") || ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the details." };
  }
  const { id, password } = parsed.data;
  const result = await prisma.adminUser.updateMany({
    where: { id, role: "SUBADMIN" },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });
  if (result.count === 0) return { error: "That sub-admin no longer exists." };
  revalidatePath("/admin/team");
  return { ok: "Password updated." };
}
