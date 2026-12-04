import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-transparent px-4">
      <section className="surface-editorial w-full max-w-lg p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#E8F3EE] text-[#102A24]">
          <Compass aria-hidden="true" size={22} />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#3B8270]">404</p>
        <h1 className="mt-2 font-serif text-2xl font-medium text-[#102A24]">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          The page may have moved or the link may be incorrect.
        </p>
        <Link
          className="btn-pill-charcoal mt-5 min-h-12"
          href="/"
        >
          Go to CampusCare
        </Link>
      </section>
    </main>
  );
}
