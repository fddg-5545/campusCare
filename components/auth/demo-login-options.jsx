"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/actions/auth";

function DemoLoginCard({ account }) {
  const [state, formAction, pending] = useActionState(signInAction, null);

  return (
    <article className="surface-editorial flex h-full min-w-0 flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#3B8270]">
            Demo role
          </p>
          <h3 className="mt-2 font-serif text-xl font-medium text-[#102A24]">
            {account.label}
          </h3>
        </div>
        <span className="rounded-full bg-[#EDF6F2] px-3 py-1 text-xs font-semibold text-[#3B8270]">
          Seeded account
        </span>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="min-w-0">
          <dt className="text-xs font-medium text-[#71817b]">Email</dt>
          <dd className="mt-1 break-all font-mono text-xs text-[#32443e]">
            {account.email}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[#71817b]">Password</dt>
          <dd className="mt-1 break-all font-mono text-xs text-[#32443e]">
            {account.password}
          </dd>
        </div>
      </dl>

      {state?.error ? (
        <p
          aria-live="assertive"
          className="mt-4 rounded-xl border border-[#f1d2d2] bg-[#fff7f7] px-3 py-2 text-sm leading-5 text-[#a62d2d]"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-auto pt-5">
        <input name="email" type="hidden" value={account.email} />
        <input name="password" type="hidden" value={account.password} />
        <button
          className="btn-pill-charcoal min-h-12 w-full disabled:cursor-wait disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Signing in..." : `Continue as ${account.label}`}
        </button>
      </form>
    </article>
  );
}

export function DemoLoginOptions({ accounts }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {accounts.map((account) => (
        <li key={account.role}>
          <DemoLoginCard account={account} />
        </li>
      ))}
    </ul>
  );
}
