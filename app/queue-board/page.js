import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { QueueBoardLive } from "./queue-board-live";

async function QueueBoardContent() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("queue_board")
    .select("token_number, status, officer_room, officer_name")
    .order("officer_room", { ascending: true })
    .order("token_number", { ascending: true });

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[#102A24] sm:px-6 sm:py-12">
      <div className="animate-fade-slide-up mx-auto max-w-7xl">
      <header className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3B8270]">
            Campus Health Centre
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#102A24] sm:text-5xl">
            Live OPD queue
          </h1>
        </div>
        <p className="text-sm text-stone-600">Today&apos;s public waiting-room display</p>
      </header>
      <div className="mt-7">
        <QueueBoardLive
          initialEntries={error ? [] : (data ?? [])}
          initialError={error ? "The current queue could not be loaded." : null}
        />
      </div>
      <footer className="mt-10 border-t border-stone-200/80 pt-5 text-xs text-stone-500">
        CampusCare · Live service coordination display
      </footer>
      </div>
    </main>
  );
}

export default function QueueBoardPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-transparent px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto h-80 max-w-7xl animate-pulse rounded-3xl border border-stone-200/80 bg-white/80" />
      </main>
    }>
      <QueueBoardContent />
    </Suspense>
  );
}
