"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Radio, RefreshCw } from "lucide-react";
import {
  formatCountdown,
  getAcknowledgementCountdown,
} from "@/lib/responder/timing";
import { createClient } from "@/lib/supabase/client";
import { cancelPatientIncidentAction } from "../actions";

export function IncidentRealtime({ incidentId, reporterId, children }) {
  const router = useRouter();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const channel = supabase
      .channel(`patient-incident-${incidentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "incidents",
          filter: `reporter_id=eq.${reporterId}`,
        },
        () => {
          if (active) router.refresh();
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "incident_events",
          filter: `incident_id=eq.${incidentId}`,
        },
        () => {
          if (active) router.refresh();
        },
      )
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setConnected(true);
          router.refresh();
        } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
          setConnected(false);
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [incidentId, reporterId, router]);

  return (
    <>
      <div className="mb-3 flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-stone-300 bg-white/90 px-4 py-2">
        <p aria-live="polite" className="inline-flex items-center gap-2 text-sm font-semibold text-[#302a2a]" role="status">
          <Radio aria-hidden="true" className={connected ? "text-[#1f805f]" : "text-[#756b6b]"} size={17} />
          {connected ? "Live status updates" : "Live updates reconnecting"}
        </p>
        {!connected ? (
          <button
            aria-label="Refresh incident status"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-stone-300 px-4 text-xs font-bold text-[#302a2a] hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211d1d]"
            onClick={() => router.refresh()}
            type="button"
          >
            <RefreshCw aria-hidden="true" size={14} />
            Refresh
          </button>
        ) : null}
      </div>
      {children}
    </>
  );
}

export function ResponderIncidentRealtime({ incidentId, userId, children }) {
  const router = useRouter();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const channel = supabase
      .channel(`responder-incident-${incidentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "incidents",
          filter: `assigned_to=eq.${userId}`,
        },
        () => {
          if (active) router.refresh();
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "incident_events",
          filter: `incident_id=eq.${incidentId}`,
        },
        () => {
          if (active) router.refresh();
        },
      )
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setConnected(true);
          router.refresh();
        } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
          setConnected(false);
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [incidentId, router, userId]);

  return (
    <>
      <p
        aria-live="polite"
        className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#b8adad] bg-white px-3 text-xs font-semibold text-[#302a2a]"
        role="status"
      >
        <Radio
          aria-hidden="true"
          className={connected ? "text-[#1f805f]" : "text-[#756b6b]"}
          size={15}
        />
        {connected
          ? "Live incident timeline"
          : "Timeline reconnecting; refresh for current status"}
      </p>
      {children}
    </>
  );
}

export function IncidentSlaCountdown({
  acknowledgementStartedAt,
  acknowledgementTimeoutSeconds,
  reportedAt,
  serverNow,
}) {
  const [now, setNow] = useState(() => new Date(serverNow).getTime());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown =
    acknowledgementTimeoutSeconds == null
      ? null
      : getAcknowledgementCountdown(
          acknowledgementStartedAt || reportedAt,
          acknowledgementTimeoutSeconds,
          now,
        );
  const overdue = countdown && countdown.remainingSeconds === 0;

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-700 bg-[#141413] px-4 py-4 text-white">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">
          Responder acknowledgement SLA
        </p>
        <p className={`mt-1 text-sm font-semibold ${overdue ? "text-rose-300" : "text-white"}`}>
          {countdown
            ? overdue
              ? "Acknowledgement overdue"
              : "Time remaining to acknowledge"
            : "No acknowledgement timer is configured"}
        </p>
      </div>
      {countdown ? (
        <span
          aria-live="off"
          className={`rounded-xl px-4 py-2 font-mono text-2xl font-bold tabular-nums ${
            overdue ? "bg-rose-500/15 text-rose-300" : "bg-white/10 text-amber-200"
          }`}
        >
          {overdue
            ? `+${formatCountdown(countdown.overdueSeconds)}`
            : formatCountdown(countdown.remainingSeconds)}
        </span>
      ) : null}
    </div>
  );
}

export function CancelPatientIncidentForm({ incidentId }) {
  const [state, formAction, pending] = useActionState(
    cancelPatientIncidentAction,
    null,
  );

  return (
    <form action={formAction} className="mt-3 space-y-3">
      <input name="incidentId" type="hidden" value={incidentId} />
      <button
        className="min-h-12 rounded-xl border-2 border-[#7b2525] bg-white px-5 text-sm font-extrabold text-[#7b2525] hover:bg-[#fff1f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211d1d] disabled:cursor-wait disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Cancelling report..." : "Cancel (false alarm)"}
      </button>
      {state?.error ? (
        <p className="text-sm font-semibold text-[#7b2525]" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p className="text-sm font-semibold text-[#245c48]" role="status">
          {state.success}
        </p>
      ) : null}
    </form>
  );
}
