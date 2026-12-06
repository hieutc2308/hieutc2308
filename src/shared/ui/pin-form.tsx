"use client";

import { useId, useRef, useState, type FormEvent } from "react";

const field = "h-11 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const button = "min-h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50";

export function PinForm({ endpoint, onUnlocked, onCancel }: {
  endpoint: string;
  onUnlocked: () => void;
  onCancel?: () => void;
}) {
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin) || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
        cache: "no-store",
      });
      if (response.ok) {
        setPin("");
        onUnlocked();
        return;
      }
      if (response.status === 401) {
        setPin("");
        setError("That PIN is not valid.");
      } else if (response.status === 429) {
        setError("Too many attempts. Try again later.");
      } else {
        setError("Unable to unlock. Try again.");
      }
    } catch {
      setError("Unable to unlock. Try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
      input.current?.focus();
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-xs text-muted-foreground">
          4-digit PIN
          <input
            ref={input}
            className={`${field} w-28 font-mono tracking-widest`}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            maxLength={4}
            pattern="[0-9]{4}"
            required
            readOnly={busy}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            value={pin}
            onChange={(event) => { setPin(event.target.value.replace(/[^0-9]/g, "")); setError(""); }}
          />
        </label>
        <button type="submit" className={button} disabled={busy}>{busy ? "Unlocking…" : "Unlock"}</button>
        {onCancel && <button type="button" className={button} disabled={busy} onClick={onCancel}>Cancel</button>}
      </div>
      {error && <p id={errorId} className="text-sm text-destructive" role="alert">{error}</p>}
    </form>
  );
}
