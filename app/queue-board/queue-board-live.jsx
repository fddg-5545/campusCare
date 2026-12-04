"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleAlert, RefreshCw, Radio } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const statusLabels = {
  waiting: "Waiting",
  called: "Called",
  in_consult: "In consultation",
  done: "Completed",
  skipped: "Skipped",
};

export function QueueBoardLive({ initialEntries, initialError }) {
  const [entries, setEntries] = useState(initialEntries);
  const [error, setError] = useState(initialError);
  const [connectionStatus, setConnectionStatus] = useState("CONNECTING");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    const supabase = createClient();
    const { data, error: requestError } = await supabase
      .from("queue_board")
      .select("token_number, status, officer_room, officer_name")
      .order("officer_room", { ascending: true })
      .order("token_number", { ascending: true });
    if (requestError) {
      setError("The current queue could not be loaded.");
    } else {
      setEntries(data ?? []);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const channel = supabase
      .channel("public-opd-board")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "opd_queue_entries" },
        () => refresh(),
      )
      .subscribe((status) => {
        if (!active) return;
        setConnectionStatus(status);
        if (status === "SUBSCRIBED") refresh();
      });

    const polling = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.clearInterval(polling);
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const liveUnavailable = ["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(connectionStatus);
  const lanes = [
    {
      id: "waiting",
      title: "Waiting",
      description: "Tokens ready for the next call",
      accent: "border-amber-200 bg-[#FAF9F5]",
      badge: "bg-amber-100 text-amber-800",
      entries: (entries ?? []).filter((entry) => entry.status === "waiting"),
    },
    {
      id: "serving",
      title: "Now serving",
      description: "Currently called or in consultation",
      accent: "border-[#123E35] bg-[#123E35] text-[#F7FBF9]",
      badge: "bg-[#E8F3EE] text-[#145345]",
      entries: (entries ?? []).filter((entry) =>
        ["called", "in_consult"].includes(entry.status),
      ),
    },
    {
      id: "completed",
      title: "Completed",
      description: "Closed visits for today",
      accent: "border-[#C5E0D4] bg-[#EDF6F2]",
      badge: "bg-[#C5E0D4] text-[#36553A]",
      entries: (entries ?? []).filter((entry) =>
        ["done", "skipped"].includes(entry.status),
      ),
    },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex min-h-10 items-center gap-2 rounded-full border border-stone-200 bg-white/80 px-3 text-xs font-semibold text-stone-700">
        {liveUnavailable ? <CircleAlert aria-hidden="true" className="text-[#E0A030]" size={15} /> : <Radio aria-hidden="true" className="text-[#3B8270]" size={15} />}
          {liveUnavailable ? "Live connection unavailable; auto-refreshing" : "Live waiting-room updates"}
        </p>
        <button
          className="btn-pill-charcoal min-h-11 gap-2 px-4"
          disabled={refreshing}
          onClick={refresh}
          type="button"
        >
          <RefreshCw aria-hidden="true" className={refreshing ? "animate-spin" : ""} size={16} />
          Refresh
        </button>
      </div>
      {error ? (
        <p className="rounded-2xl border border-rose-400/30 bg-rose-950/50 p-5 text-sm text-rose-200" role="alert">
          {error}
        </p>
      ) : null}
      {!error && !(entries ?? []).length ? (
        <div className="surface-editorial px-6 py-16 text-center">
          <h2 className="font-serif text-xl font-medium text-[#102A24]">No active OPD queue</h2>
          <p className="mt-2 text-sm text-stone-600">Please wait for the next check-in.</p>
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-3">
        {lanes.map((lane) => (
          <section
            aria-label={`${lane.title} queue lane`}
            className={`min-h-72 rounded-3xl border p-4 shadow-[0_8px_30px_rgba(16,42,36,0.06)] sm:p-5 ${lane.accent}`}
            key={lane.id}
          >
            <div className={`flex items-start justify-between gap-3 border-b pb-4 ${lane.id === "serving" ? "border-white/15" : "border-stone-900/10"}`}>
              <div>
                <h2 className="font-serif text-xl font-medium tracking-tight">{lane.title}</h2>
                <p className={`mt-1 text-xs ${lane.id === "serving" ? "text-stone-300" : "text-stone-600"}`}>{lane.description}</p>
              </div>
              {lane.id === "serving" ? (
                <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${lane.badge}`}>
                <span className="size-2 animate-pulse rounded-full bg-white" />
                  Live
                </span>
              ) : (
                <span className={`rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${lane.badge}`}>
                  {lane.entries.length} tokens
                </span>
              )}
            </div>
            {!lane.entries.length ? (
              <p className={`mt-4 rounded-2xl border px-4 py-8 text-center text-xs leading-5 ${lane.id === "serving" ? "border-white/10 bg-white/5 text-stone-300" : "border-stone-900/10 bg-white/70 text-stone-600"}`}>
                {lane.id === "completed"
                  ? "Completed visits leave the public live queue."
                  : "No tokens in this lane right now."}
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {lane.entries.map((entry) => {
                  const nowServing = lane.id === "serving";
                  return (
                    <li
                      className={`flex min-h-28 items-center justify-between gap-3 rounded-2xl border p-4 shadow-sm ${
                        nowServing
                          ? "border-white/15 bg-[#123E35] ring-1 ring-white/10"
                          : "border-stone-200 bg-white/90"
                      }`}
                      key={`${lane.id}-${entry.officer_room}-${entry.token_number}`}
                    >
                      <div>
                        <p className={`text-xs font-semibold ${nowServing ? "text-stone-200" : "text-stone-700"}`}>
                          {entry.officer_name?.trim() || "Medical Officer"}
                        </p>
                        <p className={`mt-1 text-[10px] font-bold uppercase tracking-[0.16em] ${nowServing ? "text-stone-400" : "text-stone-500"}`}>
                          {entry.officer_room || "OPD room"}
                        </p>
                        <p className={`mt-1 font-mono text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl ${nowServing ? "text-[#F7FBF9]" : "text-[#102A24]"}`}>
                          {entry.token_number}
                        </p>
                      </div>
                      {nowServing ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F5] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[#102A24]">
                          <span className="size-2 animate-pulse rounded-full bg-[#3B8270]" />
                          {statusLabels[entry.status] ?? entry.status}
                        </span>
                      ) : (
                        <span className="max-w-24 rounded-full bg-stone-100 px-3 py-2 text-center text-[10px] font-bold text-stone-700">
                          {statusLabels[entry.status] ?? entry.status}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
