import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Radio,
  ShieldCheck,
} from "lucide-react";

export function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-8 sm:py-10">
      <div className="animate-fade-slide-up mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-white shadow-float lg:min-h-[min(760px,calc(100vh-5rem))] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#10243A] to-[#0F766E] p-10 text-white lg:flex xl:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border border-white/10"
          />
          <Link
            className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            href="/"
          >
            <span className="grid size-11 place-items-center rounded-2xl border border-white/15 bg-white/10 text-emerald-100 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <Activity aria-hidden="true" size={22} strokeWidth={2} />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              CampusCare
            </span>
          </Link>

          <div className="relative z-10 max-w-md py-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              Campus health, connected
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-[1.1] tracking-[-0.045em] text-white">
              Care coordination that keeps campus moving.
            </h2>
            <p className="mt-5 text-sm leading-7 text-slate-200">
              Find campus health services, keep track of appointments, and
              coordinate a timely response when help is needed.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                {
                  icon: CalendarDays,
                  title: "Student OPD",
                  detail: "Appointments and campus service access",
                },
                {
                  icon: Radio,
                  title: "Live queue",
                  detail: "Follow token status as it changes",
                },
                {
                  icon: Clock3,
                  title: "Emergency SLA",
                  detail: "Acknowledgement tracking and escalation",
                },
              ].map(({ icon: Icon, title, detail }) => (
                <li
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-3 backdrop-blur-sm"
                  key={title}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-teal-100">
                    <Icon aria-hidden="true" size={19} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{title}</span>
                    <span className="mt-0.5 block text-xs text-slate-300">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-200" size={18} />
              <p className="text-xs leading-5 text-slate-200">
                Your campus role and access are verified securely with
                CampusCare.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-slate-300">
            <span>Campus services, in sync</span>
            <span className="inline-flex items-center gap-1">
              Secure access
              <ArrowUpRight aria-hidden="true" size={14} />
            </span>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col bg-[#F8FAFC] px-5 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <Link
            className="inline-flex w-fit items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary lg:hidden"
            href="/"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
              <Activity aria-hidden="true" size={20} strokeWidth={2} />
            </span>
            <span className="text-base font-bold tracking-tight text-text">
              CampusCare
            </span>
          </Link>

          <div className="my-auto w-full max-w-md self-center rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.10)] sm:p-8 lg:py-9">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-text sm:text-[2.1rem]">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-text">
              {description}
            </p>
            <div className="mt-8">{children}</div>
            {footer ? (
              <div className="mt-7 border-t border-border pt-5 text-center text-sm text-muted-text">
                {footer}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
