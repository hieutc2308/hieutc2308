"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { PinForm } from "@/shared/ui/pin-form";

export function PlacesPinGate() {
  const router = useRouter();
  return (
    <main className="relative min-h-screen flex items-center justify-center px-6">
      <div className="relative z-10 flex flex-col items-center gap-6 max-w-sm w-full -mt-24">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Private Access</h1>
          <p className="text-muted-foreground text-sm">Enter the 4-digit PIN to continue</p>
        </div>
        <PinForm endpoint="/places/api/access" onUnlocked={() => router.refresh()} />
        <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mt-2">
          <Lock className="w-6 h-6 text-blue-400" />
        </div>
      </div>
    </main>
  );
}

export function LockPlacesButton() {
  const router = useRouter();
  const [error, setError] = useState(false);

  async function lock() {
    try {
      const response = await fetch("/places/api/access", { method: "DELETE", cache: "no-store" });
      if (!response.ok) throw new Error("Lock failed");
      router.refresh();
    } catch {
      setError(true);
    }
  }

  return (
    <div className="text-center">
      <button type="button" onClick={lock} className="min-h-11 rounded-lg px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-blue-400">
        Lock Saved Places
      </button>
      {error && <p role="alert" className="text-sm text-red-400">Unable to lock. Try again.</p>}
    </div>
  );
}
