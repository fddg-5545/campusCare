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
      .select("token_number, status, officer_room")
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
      accent: "border-amber-400 bg-amber-50/70",
      badge: "bg-amber-100 text-amber-800",
      entries: (entries ?? []).filter((entry) => entry.status === "waiting"),
    },
    {
      id: "serving",
      title: "Now serving",
      description: "Currently called or in consultation",
      accent: "border-teal-300 bg-teal-50/70 shadow-[0_16px_44px_rgba(15,118,110,0.12)]",
      badge: "bg-[#0F766E] text-white",
      entries: (entries ?? []).filter((entry) =>
        ["called", "in_consult"].includes(entry.status),
      ),
    },
    {
      id: "completed",
      title: "Completed",
      description: "Closed visits for today",
      accent: "border-emerald-300 bg-emerald-50/60",
      badge: "bg-emerald-100 text-emerald-800",
      entries: (entries ?? []).filter((entry) =>
        ["done", "skipped"].includes(entry.status),
      ),
    },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200">
        {liveUnavailable ? <CircleAlert aria-hidden="true" className="text-amber-400" size={15} /> : <Radio aria-hidden="true" className="text-emerald-300" size={15} />}
          {liveUnavailable ? "Live connection unavailable; auto-refreshing" : "Live waiting-room updates"}
        </p>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10"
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
        <div className="rounded-3xl border border-white/10 bg-[#111f29] px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-white">No active OPD queue</h2>
          <p className="mt-2 text-sm text-slate-400">Please wait for the next check-in.</p>
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-3">
        {lanes.map((lane) => (
          <section
            aria-label={`${lane.title} queue lane`}
            className={`min-h-72 rounded-3xl border p-4 text-slate-900 shadow-[0_20px_56px_rgba(0,0,0,0.18)] sm:p-5 ${lane.accent}`}
            key={lane.id}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 pb-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight">{lane.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{lane.description}</p>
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
              <p className="mt-4 rounded-2xl border border-slate-900/10 bg-white/70 px-4 py-8 text-center text-xs leading-5 text-slate-600">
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
                      className={`flex min-h-28 items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm ${
                        nowServing
                          ? "border-teal-300 ring-2 ring-teal-200/70"
                          : "border-slate-200"
                      }`}
                      key={`${lane.id}-${entry.officer_room}-${entry.token_number}`}
                    >
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                          {entry.officer_room || "OPD room"}
                        </p>
                        <p className="mt-1 font-mono text-4xl font-bold leading-none tracking-tight text-[#0F172A] tabular-nums sm:text-5xl">
                          {entry.token_number}
                        </p>
                      </div>
                      {nowServing ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#0F766E] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-white">
                          <span className="size-2 animate-pulse rounded-full bg-emerald-200" />
                          {statusLabels[entry.status] ?? entry.status}
                        </span>
                      ) : (
                        <span className="max-w-24 rounded-full bg-slate-100 px-3 py-2 text-center text-[10px] font-bold text-slate-700">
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
