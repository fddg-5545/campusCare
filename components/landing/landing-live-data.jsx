"use client";

import Link from "next/link";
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
      <div className="surface-peach relative p-5 shadow-[0_16px_40px_rgba(20,20,19,0.08)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5F7A61]">
              Campus service status
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-[#141413]">
              Live service information
            </h2>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#F3D2C4] bg-white/60 text-[#141413]">
            <HeartPulseIcon />
          </span>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-[#F3D2C4] bg-white/65 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FDE8DF] text-[#141413]">
              <CalendarDays aria-hidden="true" size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-stone-600">Next available</p>
              <p className="mt-1 truncate text-sm font-semibold text-[#141413]">
                <NextAvailability availability={data.availability} />
              </p>
            </div>
            <ArrowStatus />
          </div>
          <div
            aria-live="polite"
            className="flex min-h-16 items-center gap-3 rounded-2xl border border-[#CBD9C6] bg-[#EBF4DF] px-4 py-3"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/70 text-[#5F7A61]">
              <Radio aria-hidden="true" size={17} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#5F7A61]">OPD queue</p>
              <p className="mt-1 text-sm font-semibold text-[#141413]">
                <QueueSummary queue={data.queue} />
              </p>
            </div>
            <span className="ml-auto shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#5F7A61]">
              Live
            </span>
          </div>
          <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-[#F3D2C4] bg-white/65 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EBF4DF] text-[#5F7A61]">
              <ShieldIcon />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-stone-600">Emergency desk</p>
              <p className="mt-1 text-sm font-semibold text-[#141413]">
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
          <p           className="mt-3 text-xs leading-5 text-stone-600" role="status">
            Live updates could not be refreshed. Displaying the last available
            data.
          </p>
        ) : null}
        <Link
          className="btn-pill-charcoal mt-5 min-h-12 w-full"
          href="/patient/book-appointment"
        >
          Book a consultation
        </Link>
      </div>
    </aside>
  );
}

function ArrowStatus() {
  return (
    <span className="ml-auto grid size-8 shrink-0 place-items-center rounded-full border border-stone-200 text-stone-500">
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
      className="relative z-10 -mt-7 border-y border-stone-200/80 bg-[#FAF7F2]/85 py-8 sm:py-10"
      id="live-queue"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5F7A61]">
              Campus pulse
            </p>
            <h2 className="mt-1 font-serif text-xl font-medium tracking-tight text-text">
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
              className="surface-editorial group relative min-h-36 overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:shadow-xl"
              key={label}
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  tone === "teal"
                    ? "bg-[#FDE8DF] text-[#141413]"
                    : tone === "sky"
                      ? "bg-[#EBF4DF] text-[#5F7A61]"
                      : "bg-[#FDE8DF] text-[#C86D51]"
                }`}>
                <Icon aria-hidden="true" size={19} />
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                  ["error", "unconfigured"].includes(state)
                    ? "bg-slate-100 text-slate-600"
                    : "bg-[#EBF4DF] text-[#5F7A61]"
                }`}>
                  <span className={`size-1.5 rounded-full ${
                    ["error", "unconfigured"].includes(state)
                      ? "bg-slate-400"
                      : "animate-pulse bg-[#5F7A61]"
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
      className="border-y border-stone-200/80 bg-[#FAF7F2]/70 py-16 sm:py-20"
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
            className="surface-editorial mt-8 p-6 text-center text-sm text-muted-text"
            role="status"
          >
            {availability.state === "unconfigured"
              ? "Live availability data is not configured. Please check the server-side Supabase setup."
              : "Medical officer availability could not be loaded. Please try again later."}
          </p>
        ) : availability.officers.length === 0 ? (
          <p className="surface-editorial mt-8 p-6 text-center text-sm text-muted-text">
            No open appointment times have been published yet.
          </p>
        ) : (
          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {availability.officers.map((officer, index) => (
              <li
                className="surface-editorial p-5"
                key={`${officer.department}-${officer.designation}-${officer.room ?? "room-unlisted"}-${index}`}
              >
                <span className="grid size-11 place-items-center rounded-xl bg-[#FDE8DF] text-[#141413]">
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
                    className="shrink-0 text-[#5F7A61]"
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
      className="min-h-64 animate-pulse rounded-3xl border border-stone-200/80 bg-white/80 shadow-card motion-reduce:animate-none"
    />
  );
}
