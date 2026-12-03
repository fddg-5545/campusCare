import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { QueueBoardLive } from "./queue-board-live";

async function QueueBoardContent() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("queue_board")
    .select("token_number, status, officer_room")
    .order("officer_room", { ascending: true })
    .order("token_number", { ascending: true });

  return (
    <main className="min-h-screen bg-[#0b1720] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="animate-fade-slide-up mx-auto max-w-7xl">
      <header className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38b2a7]">
            Campus Health Centre
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Live OPD queue
          </h1>
        </div>
        <p className="text-sm text-slate-400">Today&apos;s public waiting-room display</p>
      </header>
      <div className="mt-7">
        <QueueBoardLive
          initialEntries={error ? [] : (data ?? [])}
          initialError={error ? "The current queue could not be loaded." : null}
        />
      </div>
      <footer className="mt-10 border-t border-white/10 pt-5 text-xs text-slate-500">
        CampusCare · Live service coordination display
      </footer>
      </div>
    </main>
  );
}

export default function QueueBoardPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#0b1720] px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto h-80 max-w-7xl animate-pulse rounded-3xl border border-white/10 bg-[#111f29]" />
      </main>
    }>
      <QueueBoardContent />
    </Suspense>
  );
}
