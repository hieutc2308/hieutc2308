import { PlaceSearch } from "@/features/places/components/PlaceSearch";
import { LockPlacesButton, PlacesPinGate } from "@/features/places/components/PinLock";
import { PlacesNav } from "@/features/places/components/PlacesNav";
import { PLACES_COOKIE, placesUnlocked } from "@/features/places/server";
import { cookies } from "next/headers";
import { MapPin } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "AI Place Suggester - Tran Chi Hieu",
  description:
    "Find the perfect place in Hanoi using natural language. Powered by Claude and Hieu's Google Maps saved places.",
};

export default async function PlacesPage() {
  const jar = await cookies();
  if (!placesUnlocked(jar.get(PLACES_COOKIE)?.value ?? "")) {
    return <PlacesPinGate />;
  }

  return (
    <main className="relative min-h-screen py-24 px-6">
      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            ← Back to portfolio
          </Link>

          <div className="flex justify-center mb-6">
            <PlacesNav active="search" />
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-400" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Find a Place
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-lg mx-auto">
            A collection of my go-to places. Find a café, food, or your next favorite spot.
          </p>
        </div>

        {/* Search */}
        <PlaceSearch />
        <LockPlacesButton />

        {/* Footer note */}
        <p className="text-center text-xs text-muted-foreground mt-12">
          Powered by Claude · Places sourced from Hieu&apos;s saved lists
        </p>
      </div>
    </main>
  );
}
