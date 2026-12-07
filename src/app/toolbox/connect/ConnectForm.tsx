"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/ui/button";

type ConnectProps = {
  email?: string;
  authorizationId?: string;
  expiredLink: boolean;
  authorization?: { id: string; client: string; callback: string };
};

const inputStyle = "block min-h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ConnectForm({ email: memberEmail, authorization, authorizationId, expiredLink }: ConnectProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(expiredLink ? "This sign-in link is invalid or has expired. Request a new link." : "");

  async function act(action: "send-link" | "approve" | "deny" | "sign-out") {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/toolbox/auth", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email, id: authorization?.id ?? authorizationId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Try again in a moment.");
      if (result.redirect) window.location.assign(result.redirect);
      else if (action === "send-link") setLinkSent(true);
      else router.refresh();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void act("send-link");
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
            disabled={pending || linkSent} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        {linkSent && <p role="status" className="text-sm text-muted-foreground">
          If this address has an active invitation, open the sign-in link in this browser.
        </p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending || linkSent}>{pending ? "Working…" : "Send sign-in link"}</Button>
          {linkSent && <Button type="button" variant="ghost" onClick={() => setLinkSent(false)}>Change email</Button>}
        </div>
      </form>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
