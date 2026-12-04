import Link from "next/link";
import Image from "next/image";
import {
  Ambulance,
  Activity,
  ArrowRight,
  Brain,
  CalendarDays,
  Check,
  ClipboardList,
  HeartHandshake,
  LifeBuoy,
  MapPin,
  Radio,
  ShieldCheck,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import {
  LandingAvailabilityPreview,
  LandingHeroLivePanel,
  LandingLiveStatusStrip,
  LandingLiveDataProvider,
  LandingLiveDataLoading,
} from "@/components/landing/landing-live-data";
import { connection } from "next/server";
import { getLandingPublicStatus } from "@/lib/landing/public-status";
import { LandingNavigation } from "@/components/landing/landing-navigation";
import heroEngraving from "@/images/hero-engraving.png";
import campusOfficer from "@/images/campus-officer.png";
import campusClinicLounge from "@/images/campus-clinic-lounge.png";
import campusCoordinationDesk from "@/images/campus-coordination-desk.png";

const services = [
  {
    title: "General Medicine",
    description:
      "Check campus medical officer availability and coordinate an appointment.",
    icon: Stethoscope,
    tone: "teal",
  },
  {
    title: "Dental",
    description:
      "Find a published dental appointment time and follow its status.",
    icon: CalendarDays,
    tone: "sky",
  },
  {
    title: "Physiotherapy",
    description:
      "Coordinate access to campus physiotherapy service appointments.",
    icon: Activity,
    tone: "amber",
  },
  {
    title: "Counselling coordination",
    description:
      "Find campus support contacts and coordinate a service appointment.",
    icon: Brain,
    tone: "teal",
  },
  {
    title: "First Aid",
    description:
      "Share a campus incident location so on-duty responders can coordinate a response.",
    icon: LifeBuoy,
    tone: "sky",
  },
  {
    title: "Ambulance",
    description:
      "Use campus emergency procedures for transport support and response coordination.",
    icon: Ambulance,
    tone: "amber",
  },
];

const steps = [
  {
    number: "01",
    title: "Report",
    description: "Choose an incident type and the closest campus location.",
    icon: Radio,
  },
  {
    number: "02",
    title: "Routed to an on-duty responder",
    description:
      "The report is sent to the campus responder scheduled for duty.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Escalated if unacknowledged",
    description:
      "If no responder acknowledges, the configured escalation flow is notified.",
    icon: Activity,
  },
  {
    number: "04",
    title: "Resolved and logged",
    description:
      "Response updates are recorded through resolution for coordination follow-up.",
    icon: Check,
  },
];

const roles = [
  {
    title: "Patients",
    description:
      "Access campus services and follow personal appointments or queue updates.",
    icon: UsersRound,
  },
  {
    title: "Medical Officers",
    description:
      "Coordinate availability and scheduled campus health appointments.",
    icon: Stethoscope,
  },
  {
    title: "OPD Desk",
    description:
      "Support queue flow and keep service updates organized for visitors.",
    icon: ClipboardList,
  },
  {
    title: "Emergency Responders",
    description:
      "Receive incident assignments and record acknowledgement and resolution.",
    icon: Radio,
  },
];

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  centered = false,
}) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B8270]">
        {eyebrow}
      </p>
      <h2
        className="mt-3 font-serif text-3xl font-medium tracking-tight text-text sm:text-4xl"
        id={id}
      >
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted-text sm:text-base sm:leading-7">
        {description}
      </p>
    </div>
  );
}

function ServiceCard({ title, description, icon: Icon, tone }) {
  const badgeTone = {
    teal: "bg-[#E8F3EE] text-[#145345]",
    sky: "bg-[#EDF6F2] text-[#3B8270]",
    amber: "bg-[#E8F3EE] text-[#3B8270]",
  }[tone];

  return (
    <article className="surface-editorial group flex h-full flex-col p-6 transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-7">
      <span className={`grid size-12 place-items-center rounded-2xl ${badgeTone}`}>
        <Icon aria-hidden="true" size={23} strokeWidth={1.8} />
      </span>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-text">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-text">{description}</p>
    </article>
  );
}

function CampusQuickAccess() {
  const pillars = [
    "24×7 Emergency Desk",
    "Live OPD Queue Tracking",
    "Verified Campus Zones",
    "Privacy-First Coordination",
  ];

  return (
    <section
      aria-labelledby="why-campuscare-title"
      className="surface-charcoal relative mt-10 overflow-hidden p-6 sm:p-8 lg:p-10"
      id="about"
    >
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8F3EE]">
          Why CampusCare?
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl" id="why-campuscare-title">
          Campus services, coordinated with care.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {pillars.map((pillar) => (
            <div className="flex items-center gap-3 border-t border-white/15 py-4" key={pillar}>
              <span className="size-2 rounded-full bg-[#E8F3EE]" />
              <p className="text-base font-medium text-white">{pillar}</p>
            </div>
          ))}
        </div>
        <Image
          alt="A welcoming campus clinic lounge"
          className="mt-7 h-48 w-full rounded-2xl object-cover sm:h-64"
          sizes="(min-width: 1280px) 1120px, 100vw"
          src={campusClinicLounge}
        />
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            href="/queue-board"
          >
            <Radio aria-hidden="true" size={17} />
            View live queue
          </Link>
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D64545] px-5 text-sm font-bold text-white transition hover:bg-[#bd3939] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            href="/emergency"
          >
            <Ambulance aria-hidden="true" size={18} />
            Campus emergency
          </Link>
        </div>
      </div>
    </section>
  );
}

function RoleCard({ title, description, icon: Icon }) {
  return (
    <article className="surface-editorial h-full p-5">
      <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
        <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-text">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-text">{description}</p>
    </article>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-stone-200/80 bg-[#FAF9F5]/90">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:px-8 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <Link
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href="/"
          >
            <Image
              alt="CampusCare crest"
              className="size-9 rounded-full object-cover ring-1 ring-[#C5E0D4]"
              height={36}
              src="/images/image.png"
              width={36}
            />
            <span className="font-serif text-lg font-semibold text-text">CampusCare</span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-text">
            Campus health services, appointments, queues, and response teams —
            coordinated in one place.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[
                { label: "Services", href: "#services" },
                { label: "Doctors", href: "#doctors" },
                { label: "Emergency", href: "#emergency" },
                { label: "How It Works", href: "#how-it-works" },
              ].map(({ label, href }) => (
                <li key={href}>
                  <a
                    className="text-xs font-medium text-muted-text hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    href={href}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-xs text-muted-text">
            CampusCare coordinates care; it does not provide diagnoses,
            prescriptions, or treatment.
          </p>
        </div>
      </div>
    </footer>
  );
}

export async function LandingPage() {
  await connection();
  const initialStatus = await getLandingPublicStatus();

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent">
      <LandingNavigation />

      <LandingLiveDataProvider initialData={initialStatus}>
        <main>
          <section
            aria-labelledby="hero-title"
            className="relative isolate overflow-hidden text-[#102A24]"
            id="home"
          >
            <div className="animate-fade-slide-up relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C5E0D4] bg-[#EDF6F2] px-3.5 py-2 text-xs font-semibold text-[#3B8270]">
                  <span className="size-2 animate-pulse rounded-full bg-[#3B8270]" />
                  Campus health coordination · live
                </span>
                <h1
                  className="mt-6 max-w-2xl font-serif text-5xl font-medium leading-[1.04] tracking-[-0.045em] text-[#102A24] sm:text-6xl lg:text-[4.5rem]"
                  id="hero-title"
                >
                  Campus Health — Your Priority
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
                  Find campus service times, follow the OPD queue, and coordinate
                  an emergency response from one shared campus workspace.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    className="btn-pill-charcoal min-h-12 gap-2"
                    href="/patient/book-appointment"
                  >
                    Book appointment
                    <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                  <Link
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C5E0D4] bg-white/80 px-6 text-sm font-semibold text-[#102A24] transition-colors hover:bg-[#E8F3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145345] motion-reduce:transition-none"
                    href="/emergency"
                  >
                    Report emergency
                    <Radio aria-hidden="true" size={17} />
                  </Link>
                </div>
                <p className="mt-5 max-w-xl text-xs leading-5 text-stone-500">
                  CampusCare coordinates access and response; it does not
                  provide diagnoses, prescriptions, or treatment.
                </p>
              </div>

              <div className="relative mx-auto flex w-full max-w-xl flex-col items-center gap-4">
                <div className="flex h-[280px] w-full items-center justify-center rounded-3xl border border-[#DCE8E2] bg-white/55 p-5 sm:h-[340px]">
                  <Image
                    alt="Classical engraving of the Rod of Asclepius"
                    className="h-full w-full object-contain mix-blend-multiply"
                    priority
                    sizes="(min-width: 1024px) 42vw, 100vw"
                    src={heroEngraving}
                  />
                </div>
                <div className="w-full">
                  <LandingHeroLivePanel />
                </div>
              </div>
            </div>
          </section>

          <LandingLiveStatusStrip />

          <section
            aria-labelledby="services-title"
            className="py-16 sm:py-20"
            id="services"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr]">
                <div className="overflow-hidden rounded-3xl">
                  <Image
                    alt="Campus medical officer at the health centre"
                    className="h-64 w-full object-cover sm:h-80"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    src={campusOfficer}
                  />
                </div>
                <SectionHeading
                  description="Explore campus service categories and coordinate the next step."
                  eyebrow="Campus services"
                  id="services-title"
                  title="Support for the moments that matter"
                />
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service.title} {...service} />
                ))}
              </div>
              <CampusQuickAccess />
            </div>
          </section>

          <LandingAvailabilityPreview />

          <section
            aria-labelledby="how-it-works"
            className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
            id="emergency"
          >
            <SectionHeading
              centered
              description="A clear handoff from incident report through response follow-up."
              eyebrow="Emergency coordination"
              id="how-it-works"
              title="How emergency response works"
            />
            <div className="relative mt-10">
              <div
                aria-hidden="true"
                className="absolute left-[12%] right-[12%] top-6 hidden border-t border-[#C5E0D4] md:block"
              />
              <ol className="relative grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                {steps.map(({ number, title, description, icon: Icon }) => (
                  <li
                    className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6"
                    key={number}
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                        <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
                      </span>
                      <span className="text-xs font-bold tracking-[0.14em] text-primary">
                        STEP {number}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold leading-6 text-text">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-text">
                      {description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            aria-labelledby="emergency-contacts-title"
            className="border-y border-border bg-white py-14 sm:py-16"
            id="emergency-contacts"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
                      Campus emergency numbers
                    </p>
                    <h2
                      className="mt-2 text-xl font-semibold tracking-tight text-text"
                      id="emergency-contacts-title"
                    >
                      Verified contacts are not configured
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted-text">
                      No verified campus emergency phone numbers are available
                      in the project data. For immediate danger, follow your
                      campus emergency procedure or contact local emergency
                      services directly.
                    </p>
                  </div>
                  <Link
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-danger bg-white px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
                    href="/emergency"
                  >
                    Report a campus incident
                    <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="roles-title"
            className="border-y border-border bg-white py-16 sm:py-20"
            id="roles"
          >
            <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
              <div>
                <SectionHeading
                  description="People see the tools and information needed for their part in campus service coordination."
                  eyebrow="Designed for campus teams"
                  id="roles-title"
                  title="A dedicated workspace for each role"
                />
                <p className="mt-5 inline-flex items-start gap-2.5 rounded-xl bg-primary-soft px-4 py-3 text-sm leading-6 text-text">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-primary"
                    size={18}
                  />
                  Each role accesses its own protected workspace. New accounts
                  start with patient access.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {roles.map((role) => (
                  <RoleCard key={role.title} {...role} />
                ))}
              </div>
            </div>
          </section>

          <section
            aria-labelledby="about-title"
            className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-2 md:items-stretch"
            id="campus-mission"
          >
            <div className="overflow-hidden rounded-3xl">
              <Image
                alt="Campus staff coordinating health service updates"
                className="h-full min-h-72 w-full object-cover"
                sizes="(min-width: 768px) 50vw, 100vw"
                src={campusCoordinationDesk}
              />
            </div>
            <div className="surface-charcoal flex flex-col justify-center p-7 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E8F3EE]">
                Built around coordination
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-tight tracking-tight" id="about-title">
                Better coordination starts with clearer communication
              </h2>
              <p className="mt-4 text-sm leading-7 text-stone-300">
                CampusCare brings routine campus health access and emergency
                coordination into one clear experience. The goal is to make
                services easier to find, updates easier to follow, and handoffs
                easier to coordinate.
              </p>
              <p className="mt-5 text-lg font-medium leading-7 tracking-tight text-white">
                One shared platform for accessing services and seeing what
                happens next.
              </p>
              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-white">
                <Check aria-hidden="true" className="text-[#E8F3EE]" size={17} />
                Accessible service information
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-white">
                <Check aria-hidden="true" className="text-[#E8F3EE]" size={17} />
                Clear updates across campus teams
              </div>
            </div>
          </section>

          <section className="px-5 pb-16 sm:px-8 sm:pb-20">
            <div className="surface-charcoal mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-9 sm:px-10 sm:py-11 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8F3EE]">
                  Your campus services, in sync
                </p>
                <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  Make your next campus health step simpler.
                </h2>
                <p className="mt-3 text-sm leading-6 text-stone-300">
                  Sign in to coordinate appointments, queue updates, and
                  emergency reports.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FAF9F5] px-5 text-sm font-semibold text-[#102A24] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
                  href="/register"
                >
                  Create account
                  <ArrowRight aria-hidden="true" size={17} />
                </Link>
                <Link
                  className="inline-flex h-12 items-center justify-center rounded-full border border-white/50 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
                  href="/login"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </section>
        </main>
      </LandingLiveDataProvider>

      <SiteFooter />
    </div>
  );
}

export function LandingPageLoading() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavigation />
      <main
        aria-busy="true"
        aria-label="Loading CampusCare service information"
        className="mx-auto max-w-7xl space-y-8 px-5 py-12 sm:px-8"
      >
        <div className="grid min-h-80 gap-8 lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-4">
            <div className="h-5 w-56 animate-pulse rounded-full bg-primary-soft motion-reduce:animate-none" />
            <div className="h-16 max-w-lg animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />
            <div className="h-12 w-48 animate-pulse rounded-xl bg-white motion-reduce:animate-none" />
          </div>
          <LandingLiveDataLoading />
        </div>
        <p className="text-sm text-muted-text" role="status">
          Loading current campus health information…
        </p>
      </main>
    </div>
  );
}
