import "server-only";
import { cache } from "react";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sessionOptions, type SessionData } from "@/lib/session-config";
import {
  ALL_CAPABILITIES,
  sanitizeCapabilities,
  type Capability,
  type Role,
} from "@/lib/admin/permissions";

export type { SessionData };

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions());
}

// The real auth boundary: call at the top of every admin page and every admin
// mutation. Redirects to the login page when not signed in.
export async function requireAdmin(): Promise<SessionData> {
  const session = await getSession();
  if (!session.userId) redirect("/admin/login");
  return session;
}

// Sessions minted before roles existed have no `role`; treat them as OWNER so
// the sole pre-existing owner is never locked out mid-session.
export function sessionRole(session: SessionData): Role {
  return session.role ?? "OWNER";
}

// The effective set of capabilities a signed-in user has right now. OWNER gets
// everything; a SUBADMIN gets exactly what the owner granted them, read fresh
// from the database (cached per request) so access changes take effect without
// them signing out and back in.
const loadGranted = cache(async (userId: string): Promise<Capability[]> => {
  const user = await prisma.adminUser.findUnique({
    where: { id: userId },
    select: { capabilities: true },
  });
  return sanitizeCapabilities(user?.capabilities);
});

export async function sessionCapabilities(
  session: SessionData,
): Promise<Set<Capability>> {
  if (sessionRole(session) === "OWNER") return new Set(ALL_CAPABILITIES);
  if (!session.userId) return new Set();
  return new Set(await loadGranted(session.userId));
}

// The authorisation boundary: call at the top of every capability-gated page
// and mutation. Signed-in users lacking the capability bounce to the dashboard
// (the one page everyone can see), so a sub-admin who deep-links to an owner
// route never hits a raw 403.
export async function requireCapability(cap: Capability): Promise<SessionData> {
  const session = await requireAdmin();
  const caps = await sessionCapabilities(session);
  if (!caps.has(cap)) redirect("/admin");
  return session;
}
