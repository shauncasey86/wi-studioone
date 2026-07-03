// Client service for the booking diary + day-arc. Talks to the real API
// (Phase 4): availability from GET /api/availability, bookings via
// POST /api/bookings. Data shape for availability is unchanged from the mock —
// { [dayOffset]: [{ s:'HH:MM', e:'HH:MM', label }] } — so the diary's rendering
// logic does not change.

export type SlotBooking = { s: string; e: string; label: string };
export type Availability = Record<number, SlotBooking[]>;

export type BookingPayload = {
  name: string;
  email: string;
  dateISO: string;
  startHour: number;
  hours: number;
};

export type BookingResult = {
  ok: boolean;
  reference?: string;
  amountPence?: number;
  error?: string;
};

/**
 * Fetch availability. Returns null (not an empty map) on any failure so callers
 * can tell "no bookings" apart from "couldn't load" — an empty {} would render a
 * misleadingly wide-open calendar.
 */
export async function fetchAvailability(): Promise<Availability | null> {
  try {
    const res = await fetch("/api/availability", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as Availability;
  } catch {
    return null;
  }
}

// The diary and the hero day-arc both load availability on mount. Coalesce those
// two near-simultaneous requests into one; the short TTL means a later refetch
// (e.g. after a booking) still gets fresh data.
let shared: { at: number; promise: Promise<Availability | null> } | null = null;
export function fetchAvailabilityShared(): Promise<Availability | null> {
  const now = Date.now();
  if (shared && now - shared.at < 2000) return shared.promise;
  const promise = fetchAvailability();
  shared = { at: now, promise };
  return promise;
}

export async function createBooking(
  payload: BookingPayload,
): Promise<BookingResult> {
  try {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, company: "" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || "error" };
    return {
      ok: true,
      reference: data.reference,
      amountPence: data.amountPence,
    };
  } catch {
    return { ok: false, error: "network" };
  }
}

/**
 * Tell the studio the guest has sent their bank transfer. This is what hands the
 * held reservation over for confirmation — until it's called, the studio never
 * sees the booking.
 */
export async function claimPayment(
  reference: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/bookings/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || "error" };
    return { ok: true };
  } catch {
    return { ok: false, error: "network" };
  }
}
