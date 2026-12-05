"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/ui/button";

type ConnectProps = {
  email?: string;
  authorization?: { id: string; client: string; callback: string };
};

const inputStyle = "block min-h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ConnectForm({ email: memberEmail, authorization }: ConnectProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function act(action: "send-code" | "verify-code" | "approve" | "deny" | "sign-out") {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/toolbox/auth", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email, code, id: authorization?.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Try again in a moment.");
      if (result.redirect) window.location.assign(result.redirect);
      else if (action === "send-code") setCodeSent(true);
      else { setCodeSent(false); setCode(""); router.refresh(); }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void act(codeSent ? "verify-code" : "send-code");
  }

  return (
    <div className="space-y-5">
      {memberEmail ? <>
        <p className="text-sm text-muted-foreground">Signed in as {memberEmail}</p>
        {authorization ? <div className="space-y-4">
          <p><strong className="font-semibold">{authorization.client}</strong> requests read-only access to the shared Toolbox.</p>
          <p className="break-all text-sm text-muted-foreground">Callback: {authorization.callback}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={pending} onClick={() => void act("approve")}>Allow read access</Button>
            <Button type="button" variant="outline" disabled={pending} onClick={() => void act("deny")}>Decline</Button>
          </div>
        </div> : <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><a href="/api/toolbox/export?format=markdown&scope=shareable">Download Markdown</a></Button>
          <Button asChild variant="outline"><a href="/api/toolbox/export?format=json&scope=shareable">Download JSON</a></Button>
        </div>}
        <Button type="button" disabled={pending} variant="ghost" onClick={() => void act("sign-out")}>Sign out</Button>
      </> : <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2">
          <label htmlFor="toolbox-email" className="text-sm font-medium">Invited email</label>
          <input className={inputStyle} id="toolbox-email" type="email" autoComplete="email" value={email}
            disabled={pending || codeSent} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        {codeSent && <div className="space-y-2">
          <p className="text-sm text-muted-foreground">If this address has an active invitation, check its inbox for a code.</p>
          <label htmlFor="toolbox-otp" className="text-sm font-medium">Email code</label>
          <input className={inputStyle} id="toolbox-otp" inputMode="numeric" autoComplete="one-time-code"
            value={code} onChange={(event) => setCode(event.target.value)} pattern="[0-9]{6,8}" maxLength={8} required />
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending}>{pending ? "Working…" : codeSent ? "Verify code" : "Send code"}</Button>
          {codeSent && <Button type="button" variant="ghost" disabled={pending}
            onClick={() => { setCodeSent(false); setCode(""); setError(""); }}>Change email</Button>}
        </div>
      </form>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
