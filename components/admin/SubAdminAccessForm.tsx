import { updateSubAdminCapabilities } from "@/lib/admin/team-actions";
import {
  DELEGATABLE_CAPABILITIES,
  CAPABILITY_LABELS,
  type Capability,
} from "@/lib/admin/permissions";
import { SubmitButton } from "@/components/admin/SubmitButton";

// The owner's per-sub-admin section toggles. A server-rendered form bound to the
// sub-admin's id; ticking a box grants that section, unticking removes it.
export default function SubAdminAccessForm({
  id,
  granted,
}: {
  id: string;
  granted: readonly Capability[];
}) {
  return (
    <form action={updateSubAdminCapabilities.bind(null, id)}>
      <ul className="admin-caplist">
        {DELEGATABLE_CAPABILITIES.map((cap) => (
          <li key={cap}>
            <label className="admin-caplist-item">
              <input
                type="checkbox"
                name={`cap.${cap}`}
                defaultChecked={granted.includes(cap)}
              />
              <span>{CAPABILITY_LABELS[cap]}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="ops stack-sm">
        <SubmitButton className="ghost" pendingLabel="Saving…">
          Save access
        </SubmitButton>
      </div>
    </form>
  );
}
