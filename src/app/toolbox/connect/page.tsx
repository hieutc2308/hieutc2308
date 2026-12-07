import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MEMBER_COOKIE, toolboxConsent, toolboxMcpAudience, verifyToolboxWebToken } from "@/features/toolbox/server";
import { authorizationId } from "@/features/toolbox/link-auth";
import { ConnectForm } from "./ConnectForm";

export const metadata: Metadata = {
  title: "Connect to Capy Toolbox",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ConnectToolboxPage({ searchParams }: {
  searchParams: Promise<{ authorization_id?: string | string[]; sign_in_error?: string | string[] }>;
}) {
  const { authorization_id, sign_in_error } = await searchParams;
  const id = authorizationId(authorization_id);
  const token = (await cookies()).get(MEMBER_COOKIE)?.value ?? "";
  const member = await verifyToolboxWebToken(token);
  const consent = id && member ? await toolboxConsent(token, id).catch(() => null) : null;
  if (consent && "redirect" in consent) redirect(consent.redirect);
  const authorization = id && consent && "client" in consent
    ? { id, client: consent.client, callback: consent.callback } : undefined;
  const endpoint = toolboxMcpAudience();

  return (
    <main className="relative z-10 mx-auto min-h-screen w-full max-w-xl px-5 pb-16 pt-28 sm:px-7">
      <Link href="/toolbox" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline">← Back to Toolbox</Link>
      <section className="mt-5 space-y-6 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:p-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Connect to Toolbox</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sign in with an invited email to authorize read-only AI access or download an approved catalog snapshot.
          </p>
        </div>
        {id && member && !authorization ? <p role="alert" className="text-sm text-destructive">
          This authorization request has expired. Start a new connection from your AI client.
        </p> : <ConnectForm email={member?.email} authorization={authorization} authorizationId={id} expiredLink={sign_in_error === "1"} />}
        {!id && member && endpoint && <div className="space-y-2 border-t border-border pt-5">
          <h2 className="text-sm font-semibold">MCP server URL</h2>
          <code className="block break-all text-sm text-muted-foreground">{endpoint}</code>
        </div>}
      </section>
    </main>
  );
}
