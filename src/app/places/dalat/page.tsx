import { cookies } from "next/headers";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { LockPlacesButton, PlacesPinGate } from "@/features/places/components/PinLock";
import { PlacesNav } from "@/features/places/components/PlacesNav";
import { DalatTripPlanner } from "@/features/places/dalat/DalatTripPlanner";
import type { DalatPlace } from "@/features/places/dalat/types";
import { PLACES_COOKIE, placesUnlocked } from "@/features/places/server";

export const metadata = {
  title: "Dalat Trip Planner - Tran Chi Hieu",
  description:
    "Organize saved Dalat places by category and build a day-by-day trip itinerary.",
};

export default async function DalatPlacesPage() {
  const jar = await cookies();
  if (!placesUnlocked(jar.get(PLACES_COOKIE)?.value ?? "")) {
    return <PlacesPinGate />;
  }

  // Only import the private Dalat snapshot after the PIN session cookie is verified.
  const { default: rawPlaces } = await import("@/content/dalat-places.json");
  const places = rawPlaces as DalatPlace[];

  return (
    <main className="relative min-h-screen px-4 pt-24 pb-16 sm:px-6 md:py-28">
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <header className="mx-auto mb-8 max-w-6xl text-center">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Back to portfolio
          </Link>

          <div className="mb-6 flex justify-center">
            <PlacesNav active="dalat" />
          </div>

          <div className="mb-4 flex items-center justify-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10">
              <CalendarDays className="h-5 w-5 text-blue-400" aria-hidden />
            </div>
          </div>

          <h1 className="mb-3 text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">
            Dalat Trip Planner
          </h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Chọn category để lọc danh sách địa điểm, rồi thêm hoặc kéo thả vào lịch trình từng ngày.
          </p>
        </header>

        <DalatTripPlanner places={places} />

        <div className="mt-10">
          <LockPlacesButton />
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {places.length} địa điểm synced từ Dalat Saved List (Master_Places) · Lưu tự động trên trình duyệt
        </p>
      </div>
    </main>
  );
}
