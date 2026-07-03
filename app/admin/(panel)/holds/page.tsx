import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/lib/session";
import { createHold, deleteHold } from "@/lib/admin/booking-actions";
import PageHeader from "@/components/admin/PageHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

const DOW = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function hh(h: number) {
  return String(h).padStart(2, "0") + ":00";
}

export default async function HoldsPage() {
  await requireCapability("bookings");
  const holds = await prisma.recurringHold.findMany({
    orderBy: [{ weekday: "asc" }, { startHour: "asc" }],
  });

  return (
    <>
      <PageHeader
        eyebrow="Operations"
        title={
          <>
            Recurring <em>holds.</em>
          </>
        }
        lede="Weekly repeating reservations — a Tuesday class, say. Holds subtract from availability on every matching weekday."
      />

      <h2>Add a weekly hold</h2>
      <form action={createHold}>
        <fieldset>
          <div className="row">
            <div className="grow-2">
              <label htmlFor="h-weekday">Weekday</label>
              <select id="h-weekday" name="weekday" required>
                {DOW.map((d, i) => (
                  <option key={i} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="grow-1">
              <label htmlFor="h-start">Start hour (0–23)</label>
              <input
                id="h-start"
                name="startHour"
                type="number"
                min={0}
                max={23}
                required
              />
            </div>
            <div className="grow-1">
              <label htmlFor="h-end">End hour (exclusive)</label>
              <input
                id="h-end"
                name="endHour"
                type="number"
                min={1}
                max={24}
                required
              />
            </div>
          </div>
          <label htmlFor="h-label">Label (optional)</label>
          <input
            id="h-label"
            name="label"
            type="text"
            placeholder="e.g. Yoga class"
          />
          <div className="stack-sm">
            <SubmitButton className="btn" pendingLabel="Adding…">
              Add hold
            </SubmitButton>
          </div>
        </fieldset>
      </form>

      <h2>Current holds</h2>
      {holds.length === 0 ? (
        <p className="muted">No recurring holds.</p>
      ) : (
        holds.map((h) => (
          <div className="list-item" key={h.id}>
            <div className="row row-between">
              <div>
                <strong>{DOW[h.weekday]}</strong> · {hh(h.startHour)}–
                {hh(h.endHour)}
                {h.label ? ` · ${h.label}` : ""}
              </div>
              <form action={deleteHold.bind(null, h.id)}>
                <SubmitButton
                  className="ghost btn"
                  pendingLabel="Deleting…"
                  confirm="Delete this weekly hold? It reopens that slot on every matching weekday."
                >
                  Delete
                </SubmitButton>
              </form>
            </div>
          </div>
        ))
      )}
    </>
  );
}
