"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  Activity,
  Ambulance,
  CalendarDays,
  Clock3,
  MapPin,
  Radio,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { formatCampusDateTime } from "@/lib/campus-time";

const LandingDataContext = createContext(null);

export function LandingLiveDataProvider({ initialData, children }) {
  const [data, setData] = useState(initialData);
  const [refreshError, setRefreshError] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;
    const controller = new AbortController();

    async function refresh() {
      try {
        const response = await fetch("/api/landing-status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          if (active) setRefreshError(true);
          return;
        }

        const updatedData = await response.json();
        if (active) {
          setData(updatedData);
          setRefreshError(false);
        }
      } catch (error) {
        if (
          error instanceof TypeError ||
          error instanceof SyntaxError
        ) {
          if (active) setRefreshError(true);
        } else if (!(error instanceof Error && error.name === "AbortError")) {
          throw error;
        }
      } finally {
        if (active) timer = window.setTimeout(refresh, 30_000);
      }
    }

    timer = window.setTimeout(refresh, 30_000);
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <LandingDataContext.Provider value={{ data, refreshError }}>
      {children}
    </LandingDataContext.Provider>
  );
}

function useLandingLiveData() {
  const context = useContext(LandingDataContext);
  if (!context) {
    throw new Error(
      "Landing live-data components must be inside LandingLiveDataProvider.",
    );
  }
  return context;
}

function QueueSummary({ queue }) {
  if (queue.state === "unconfigured") return "Live queue data not configured";
  if (queue.state === "error") return "Live queue status unavailable";
  if (queue.state === "empty") return "No active OPD queue entries right now";

  const waitingLabel = `${queue.waitingCount} waiting`;
  if (queue.servingTokens.length === 1) {
    return `Now serving token ${queue.servingTokens[0]} · ${waitingLabel}`;
  }
  if (queue.servingTokens.length > 1) {
    return `${queue.servingTokens.length} visits being served · ${waitingLabel}`;
  }
  return `No one being served · ${waitingLabel}`;
}

function NextAvailability({ availability }) {
  if (availability.state === "unconfigured") {
    return "Live availability data not configured";
  }
  if (availability.state === "error") return "Availability preview unavailable";
  const nextOfficer = availability.officers[0];
  if (!nextOfficer) return "No open slots published";
  if (!nextOfficer.slotStart) return "Available now";

  return formatCampusDateTime(nextOfficer.slotStart, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function LandingHeroLivePanel() {
  const { data, refreshError } = useLandingLiveData();

  return (
    <aside
      aria-label="Current campus health service information"
      className="relative mx-auto w-full max-w-xl"
    >
      <div
        aria-hidden="true"
        className="absolute -right-5 -top-5 size-32 rounded-full bg-emerald-300/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-5 -left-5 size-24 rounded-full border border-teal-200/20"
      />
      <div className="relative rounded-3xl border border-white/15 bg-white/10 p-5 text-white shadow-[0_30px_90px_rgba(2,8,23,0.42)] backdrop-blur-xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-200">
              Live campus telemetry
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-white">
              The service picture now
            </h2>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-emerald-200">
            <HeartPulseIcon />
          </span>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/25 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-300/15 text-teal-200">
              <CalendarDays aria-hidden="true" size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-300">Next available</p>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                <NextAvailability availability={data.availability} />
              </p>
            </div>
            <ArrowStatus />
          </div>
          <div
            aria-live="polite"
            className="flex min-h-16 items-center gap-3 rounded-2xl border border-emerald-200/20 bg-emerald-300/10 px-4 py-3"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-300/15 text-emerald-200">
              <Radio aria-hidden="true" size={17} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-emerald-100/75">OPD queue</p>
              <p className="mt-1 text-sm font-semibold text-white">
                <QueueSummary queue={data.queue} />
              </p>
            </div>
            <span className="ml-auto shrink-0 rounded-full bg-emerald-300/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-100">
              Live
            </span>
          </div>
          <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/25 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-300/15 text-amber-200">
              <ShieldIcon />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-300">Emergency desk</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {data.emergencyDesk.onDutyCount
                  ? `${data.emergencyDesk.onDutyCount} responders on duty`
                  : data.emergencyDesk.state === "error"
                    ? "Duty status unavailable"
                    : data.emergencyDesk.state === "unconfigured"
                      ? "Duty status not configured"
                      : "No active shifts listed"}
              </p>
            </div>
          </div>
        </div>
        {refreshError ? (
          <p className="mt-3 text-xs leading-5 text-slate-300" role="status">
            Live updates could not be refreshed. Displaying the last available
            data.
          </p>
        ) : null}
      </div>
    </aside>
  );
}

function ArrowStatus() {
  return (
    <span className="ml-auto grid size-8 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300">
      <Clock3 aria-hidden="true" size={15} />
    </span>
  );
}

function HeartPulseIcon() {
  return <Activity aria-hidden="true" size={21} strokeWidth={1.8} />;
}

function ShieldIcon() {
  return (
    <ShieldCheck
      aria-hidden="true"
      className="shrink-0"
      size={19}
    />
  );
}

function StatusValue({ value, state, empty }) {
  if (state === "unconfigured") return "Live data not configured";
  if (state === "error") return "Currently unavailable";
  if (value === null || value === undefined || value === 0) return empty;
  return value;
}

export function LandingLiveStatusStrip() {
  const { data, refreshError } = useLandingLiveData();
  const items = [
    {
      label: "Medical officers available now",
      icon: Stethoscope,
      state: data.availability.state,
      value: data.availability.availableNowCount,
      empty: "None listed",
      tone: "teal",
    },
    {
      label: "Average OPD wait today",
      icon: Clock3,
      state: data.queue.state,
      value:
        data.queue.averageWaitMinutes === null
          ? null
          : `${data.queue.averageWaitMinutes} min`,
      empty: "No completed wait-time records",
      tone: "sky",
    },
    {
      label: "Emergency desk status",
      icon: Ambulance,
      state: data.emergencyDesk.state,
      value: data.emergencyDesk.onDutyCount
        ? `${data.emergencyDesk.onDutyCount} responders on duty`
        : 0,
      empty: "No active shifts listed",
      tone: "amber",
    },
  ];

  return (
    <section
      aria-label="Live campus service status"
      aria-live="polite"
      className="relative z-10 -mt-7 border-b border-slate-200 bg-[#F3FAF7] py-8 sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              Campus pulse
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-text">
              Live service status
            </h2>
          </div>
          <p className="text-xs text-muted-text">
            Refreshes automatically every 30 seconds.
          </p>
        </div>
        <dl className="grid gap-4 md:grid-cols-3">
          {items.map(({ label, icon: Icon, state, value, empty, tone }) => (
            <div
              className="group relative min-h-36 overflow-hidden rounded-2xl border border-white bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-xl"
              key={label}
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  tone === "teal"
                    ? "bg-teal-100 text-[#0F766E]"
                    : tone === "sky"
                      ? "bg-sky-100 text-sky-700"
                      : "bg-amber-100 text-amber-700"
                }`}>
                <Icon aria-hidden="true" size={19} />
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                  ["error", "unconfigured"].includes(state)
                    ? "bg-slate-100 text-slate-600"
                    : "bg-[#F3FAF7] text-[#0F766E]"
                }`}>
                  <span className={`size-1.5 rounded-full ${
                    ["error", "unconfigured"].includes(state)
                      ? "bg-slate-400"
                      : "animate-pulse bg-emerald-500"
                  }`} />
                  {["error", "unconfigured"].includes(state) ? "Status" : "Live"}
                </span>
              </div>
              <div className="mt-4">
                <dt className="text-xs font-medium text-muted-text">{label}</dt>
                <dd className="mt-1 text-xl font-bold tracking-tight text-text">
                  <StatusValue empty={empty} state={state} value={value} />
                </dd>
              </div>
            </div>
          ))}
        </dl>
        {refreshError ? (
          <p className="mt-3 text-xs text-muted-text" role="status">
            The latest live refresh failed; values shown are from the last
            successful update.
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function LandingAvailabilityPreview() {
  const { data, refreshError } = useLandingLiveData();
  const { availability } = data;

  return (
    <section
      aria-labelledby="availability-heading"
      className="border-y border-border bg-white py-16 sm:py-20"
      id="doctors"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Medical officer availability
          </p>
          <h2
            className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl"
            id="availability-heading"
          >
            Today&apos;s availability
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-text sm:text-base sm:leading-7">
            Upcoming appointment times published by campus medical officers.
          </p>
        </div>

        {refreshError ? (
          <p className="mt-5 text-center text-xs text-muted-text" role="status">
            Live updates could not be refreshed; showing the last available
            schedule.
          </p>
        ) : null}

        {availability.state === "error" ||
        availability.state === "unconfigured" ? (
          <p
            className="mt-8 rounded-2xl border border-border bg-background p-6 text-center text-sm text-muted-text"
            role="status"
          >
            {availability.state === "unconfigured"
              ? "Live availability data is not configured. Please check the server-side Supabase setup."
              : "Medical officer availability could not be loaded. Please try again later."}
          </p>
        ) : availability.officers.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-border bg-background p-6 text-center text-sm text-muted-text">
            No open appointment times have been published yet.
          </p>
        ) : (
          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {availability.officers.map((officer, index) => (
              <li
                className="rounded-2xl border border-border bg-background p-5 shadow-card"
                key={`${officer.department}-${officer.designation}-${officer.room ?? "room-unlisted"}-${index}`}
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Stethoscope aria-hidden="true" size={20} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-text">
                  {officer.designation}
                </h3>
                <p className="mt-1 text-sm text-muted-text">
                  {officer.department}
                </p>
                <p className="mt-3 flex items-center gap-2 text-xs text-text">
                  <MapPin
                    aria-hidden="true"
                    className="shrink-0 text-primary"
                    size={15}
                  />
                  {officer.room || "Room not listed"}
                </p>
                <p className="mt-3 border-t border-border pt-3 text-xs leading-5 text-muted-text">
                  Next free slot:{" "}
                  <span className="font-semibold text-text">
                    {officer.slotStart
                      ? formatCampusDateTime(officer.slotStart, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "Available now"}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function LandingLiveDataLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading live campus health information"
      className="min-h-64 animate-pulse rounded-3xl border border-border bg-white shadow-card motion-reduce:animate-none"
    />
  );
}
