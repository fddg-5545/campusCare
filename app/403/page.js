import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-transparent px-4">
      <section className="surface-editorial w-full max-w-lg p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#FDE8DF] text-[#141413]">
          <ShieldAlert aria-hidden="true" size={22} />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#5F7A61]">
          403
        </p>
        <h1 className="mt-2 font-serif text-2xl font-medium text-[#141413]">
          You don&apos;t have access to this workspace
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Your account cannot open this page. Contact a campus administrator if
          you believe you should have access.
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
