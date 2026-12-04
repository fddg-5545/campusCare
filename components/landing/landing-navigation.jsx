"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const navigationLinks = [
  { label: "Services", href: "#services" },
  { label: "Specialists", href: "#doctors" },
  { label: "Live Queue", href: "#live-queue" },
  { label: "Why CampusCare", href: "#about" },
];

function CampusCareBrand() {
  return (
    <Link
      className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      href="/"
      aria-label="CampusCare home"
    >
      <Image
        alt="CampusCare crest"
        className="size-10 rounded-full object-cover ring-1 ring-[#C5E0D4]"
        height={40}
        src="/images/image.png"
        width={40}
      />
      <span className="font-serif text-xl font-semibold tracking-tight text-[#102A24]">
        CampusCare
      </span>
    </Link>
  );
}

function NavigationLinks({ onNavigate, className = "" }) {
  return (
    <ul className={className}>
      {navigationLinks.map(({ label, href }) => (
        <li key={href}>
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted-text transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
            href={href}
            onClick={onNavigate}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function LandingNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef(null);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <header
      className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF9F5]/90 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
        <CampusCareBrand />

        <nav aria-label="Main navigation" className="hidden items-center md:flex">
          <NavigationLinks className="flex items-center gap-1" />
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[#102A24] transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
            href="/login"
          >
            Sign in
          </Link>
          <Link
            className="btn-pill-charcoal min-h-11"
            href="/patient/book-appointment"
          >
            Book appointment
          </Link>
        </div>

        <button
          aria-controls="mobile-navigation"
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="grid size-12 place-items-center rounded-full border border-stone-300 bg-white/80 text-[#102A24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          onClick={() => setIsOpen((open) => !open)}
          ref={menuButtonRef}
          type="button"
        >
          {isOpen ? (
            <X aria-hidden="true" size={21} />
          ) : (
            <Menu aria-hidden="true" size={21} />
          )}
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className={`border-t border-stone-200/80 bg-[#FAF9F5] px-5 py-4 sm:px-8 md:hidden ${
          isOpen ? "block" : "hidden"
        }`}
        id="mobile-navigation"
      >
        <NavigationLinks
          className="flex flex-col gap-1"
          onNavigate={closeMenu}
        />
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <Link
            className="inline-flex h-12 items-center justify-center rounded-full border border-stone-300 px-4 text-sm font-semibold text-[#102A24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href="/login"
            onClick={closeMenu}
          >
            Sign in
          </Link>
          <Link
            className="btn-pill-charcoal h-12 px-4"
            href="/patient/book-appointment"
            onClick={closeMenu}
          >
            Book appointment
          </Link>
        </div>
      </nav>
    </header>
  );
}
