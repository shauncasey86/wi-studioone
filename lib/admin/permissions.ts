// The admin permission model. Two roles: the OWNER (seeded from ADMIN_EMAIL,
// full access) and SUBADMIN (scoped by a per-user allow-list of capabilities the
// owner tailors on the Team page). Capabilities, not pages, are the unit of
// authorisation so the nav, the pages and the mutations all agree on one source
// of truth.
//
// Edge-safe on purpose (no "server-only", no node imports): middleware, server
// components and server actions all import it. Pure — the effective set for a
// signed-in user is resolved in lib/session.ts, which can read the database.

export type Role = "OWNER" | "SUBADMIN";

export type Capability =
  | "bookings" // bookings, blocks, holds — everything that shapes availability
  | "hours" // opening hours + booking-window rules
  | "content" // site copy
  | "lists" // reorderable lists
  | "pricing" // rate tiers (£)
  | "settings" // BACS, door code, map, contact, alerts
  | "testmode" // enter/exit testing mode, reset to defaults
  | "team"; // create/remove sub-admins

export const ALL_CAPABILITIES: readonly Capability[] = [
  "bookings",
  "hours",
  "content",
  "lists",
  "pricing",
  "settings",
  "testmode",
  "team",
];

// The sections the owner can hand to a sub-admin — one per admin area. "team"
// (minting/removing admins) and "testmode" (a destructive content reset) stay
// owner-only on purpose, so they are deliberately absent here.
export const DELEGATABLE_CAPABILITIES: readonly Capability[] = [
  "bookings",
  "hours",
  "content",
  "lists",
  "pricing",
  "settings",
];

// What a brand-new sub-admin starts with before the owner tailors their access:
// the day-to-day diary set. Also the fallback for any sub-admin with no stored
// capabilities (e.g. seeded before this field existed).
export const DEFAULT_SUBADMIN_CAPABILITIES: readonly Capability[] = [
  "bookings",
  "hours",
  "pricing",
];

// Human labels for the Team access checklist.
export const CAPABILITY_LABELS: Record<Capability, string> = {
  bookings: "Bookings, blocks & holds",
  hours: "Opening hours",
  pricing: "Pricing",
  content: "Content",
  lists: "Lists",
  settings: "Settings",
  testmode: "Testing mode & reset",
  team: "Team",
};

// Keep only recognised, delegatable capabilities from arbitrary stored/posted
// data — the boundary that stops a bad value ever becoming a grant.
export function sanitizeCapabilities(raw: unknown): Capability[] {
  const arr = Array.isArray(raw) ? raw : [];
  return DELEGATABLE_CAPABILITIES.filter((c) => arr.includes(c));
}

// Pure capability check against an explicit granted set. OWNER passes
// everything; SUBADMIN is checked against its grants (falling back to the
// default set when none are recorded).
export function hasCapability(
  role: Role | undefined,
  granted: readonly Capability[] | undefined,
  cap: Capability,
): boolean {
  if (role === "OWNER") return true;
  if (role === "SUBADMIN") {
    return (granted ?? DEFAULT_SUBADMIN_CAPABILITIES).includes(cap);
  }
  return false;
}

export function roleLabel(role: Role | undefined): string {
  return role === "SUBADMIN" ? "Sub-admin" : "Owner";
}
