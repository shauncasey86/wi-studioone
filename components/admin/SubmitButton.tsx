"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

/**
 * Submit button wired to the enclosing form's pending state (useFormStatus):
 * disables + swaps its label while the server action runs, so admin forms give
 * loading feedback and can't be double-submitted. An optional `confirm` message
 * gates destructive actions behind a native confirmation.
 */
export function SubmitButton({
  children,
  className = "btn",
  pendingLabel,
  confirm,
  formAction,
  disabled = false,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  confirm?: string;
  formAction?: (formData: FormData) => void | Promise<void>;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending || disabled}
      formAction={formAction}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

/**
 * Inline "Saving… / Saved" feedback for a server-action form. Reads the form's
 * pending state and, on the pending→idle transition, shows a transient,
 * announced success message. Place inside the same <form>.
 */
export function SaveStatus() {
  const { pending } = useFormStatus();
  const [saved, setSaved] = useState(false);
  const prev = useRef(pending);

  useEffect(() => {
    const wasPending = prev.current;
    prev.current = pending;
    if (wasPending && !pending) {
      // pending → idle: the action resolved. Schedule the flash via timers so
      // we never call setState synchronously inside the effect body.
      const show = setTimeout(() => setSaved(true), 0);
      const hide = setTimeout(() => setSaved(false), 4000);
      return () => {
        clearTimeout(show);
        clearTimeout(hide);
      };
    }
  }, [pending]);

  return (
    <p className="admin-savestatus" role="status" aria-live="polite">
      {pending ? (
        <span className="admin-saving">Saving…</span>
      ) : saved ? (
        <span className="ok">Saved</span>
      ) : null}
    </p>
  );
}
