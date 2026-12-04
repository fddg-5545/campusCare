"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("[CampusCare] Route error", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-transparent px-4">
      <section className="surface-editorial w-full max-w-lg p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#fdecec] text-[#d64545]">
          <AlertTriangle aria-hidden="true" size={22} />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-medium text-[#102A24]">CampusCare could not load this page</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Please try again. If it continues, return to the dashboard or contact campus staff.
        </p>
        <button
          className="btn-pill-charcoal mt-5 min-h-12 gap-2"
          onClick={reset}
          type="button"
        >
          <RefreshCw aria-hidden="true" size={17} />
          Try again
        </button>
      </section>
    </main>
  );
}
