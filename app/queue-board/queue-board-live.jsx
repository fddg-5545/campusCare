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
  const grouped = (entries ?? []).reduce((groups, entry) => {
    const room = entry.officer_room || "OPD room";
    if (!groups[room]) groups[room] = [];
    groups[room].push(entry);
    return groups;
  }, {});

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
      <div className="grid gap-5 lg:grid-cols-2">
        {Object.entries(grouped).map(([room, roomEntries]) => (
          <section className="rounded-3xl border border-white/10 bg-[#111f29] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:p-7" key={room}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <h2 className="text-base font-semibold text-white">{room}</h2>
              <span className="text-xs font-medium text-slate-400">{roomEntries.length} active tokens</span>
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {roomEntries.map((entry) => {
                const nowServing = ["called", "in_consult"].includes(entry.status);
                return (
                  <li className={`flex min-h-32 items-center justify-between gap-4 rounded-2xl border p-5 ${nowServing ? "border-emerald-300/40 bg-emerald-300/10" : "border-white/10 bg-[#0b1720]"}`} key={`${room}-${entry.token_number}`}>
                    <div>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${nowServing ? "text-emerald-300" : "text-slate-400"}`}>
                        {nowServing ? "Now serving" : "Token"}
                      </p>
                      <p className="mt-2 font-mono text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                        {entry.token_number}
                      </p>
                    </div>
                    {nowServing ? (
                      <span className="flex items-center gap-2 rounded-full bg-emerald-300/15 px-3 py-2 text-xs font-bold text-emerald-200">
                        <span className="live-beacon size-2 rounded-full bg-rose-400" />
                        NOW SERVING
                      </span>
                    ) : (
                      <span className="max-w-28 rounded-full border border-white/10 px-3 py-2 text-center text-xs font-semibold text-slate-300">
                        {statusLabels[entry.status] ?? entry.status}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
