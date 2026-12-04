import Link from "next/link";
import Image from "next/image";
import defaultShowcaseImage from "@/images/campus-clinic-lounge.png";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Radio,
  ShieldCheck,
} from "lucide-react";

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
  showcaseImage,
  showcaseImageAlt,
}) {
  return (
    <main className="min-h-screen bg-transparent px-4 py-6 sm:px-8 sm:py-10">
      <div className="animate-fade-slide-up mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl items-stretch gap-5 lg:min-h-[min(760px,calc(100vh-5rem))] lg:grid-cols-2">
        <aside className="surface-charcoal relative hidden flex-col justify-between overflow-hidden p-8 text-white lg:flex xl:p-12">
          <Image
            alt={showcaseImageAlt ?? "Campus health coordination space"}
            className="absolute inset-0 size-full object-cover opacity-30 mix-blend-screen"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            src={showcaseImage ?? defaultShowcaseImage}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#102A24]/35 via-transparent to-[#102A24]/85" />
          <Link
            className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            href="/"
          >
            <Image
              alt="CampusCare crest"
              className="size-11 rounded-full object-cover ring-1 ring-[#C5E0D4]"
              height={44}
              src="/images/image.png"
              width={44}
            />
            <span className="font-serif text-xl font-semibold tracking-tight text-white">
              CampusCare
            </span>
          </Link>

          <div className="relative z-10 max-w-md py-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8F3EE]">
              <span className="size-1.5 rounded-full bg-[#E8F3EE]" />
              Campus health, connected
            </p>
            <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.1] tracking-[-0.035em] text-white">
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
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3"
                  key={title}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#E8F3EE]">
                    <Icon aria-hidden="true" size={19} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{title}</span>
                    <span className="mt-0.5 block text-xs text-stone-200">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-[#E8F3EE]" size={18} />
              <p className="text-xs leading-5 text-stone-200">
                Your campus role and access are verified securely with
                CampusCare.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-stone-200">
            <span>Campus services, in sync</span>
            <span className="inline-flex items-center gap-1">
              Secure access
              <ArrowUpRight aria-hidden="true" size={14} />
            </span>
          </div>
        </aside>

        <section className="surface-editorial flex min-w-0 flex-col px-5 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <Link
            className="inline-flex w-fit items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary lg:hidden"
            href="/"
          >
            <Image
              alt="CampusCare crest"
              className="size-9 rounded-full object-cover ring-1 ring-[#C5E0D4]"
              height={36}
              src="/images/image.png"
              width={36}
            />
            <span className="font-serif text-lg font-semibold tracking-tight text-[#102A24]">
              CampusCare
            </span>
          </Link>

          <div className="my-auto w-full max-w-md self-center rounded-3xl p-1 sm:p-3 lg:py-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium tracking-[-0.035em] text-[#102A24] sm:text-[2.1rem]">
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
