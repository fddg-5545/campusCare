import Link from "next/link";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { getUserSafely } from "@/lib/auth/supabase-auth";

export const metadata = {
  title: "Choose a new password | CampusCare",
  description: "Set a new password for your CampusCare account.",
};

async function ResetPasswordContent() {
  await connection();

  let canResetPassword = false;
  let unavailable = false;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { user, error } = await getUserSafely(supabase);

    if (error && error.name !== "AuthSessionMissingError") {
      throw error;
    }

    canResetPassword = Boolean(user);
  } else {
    unavailable = true;
  }

  return (
    <>
      {canResetPassword ? (
        <ResetPasswordForm />
      ) : (
        <div className="space-y-5">
          <p
            className="rounded-xl border border-[#e2ebe7] bg-[#f7faf8] px-4 py-3 text-sm leading-5 text-[#52645d]"
            role="status"
          >
            {unavailable
              ? "Password recovery is not available until campus sign-in is configured."
              : "This reset link has expired or has already been used. Request a new link to continue."}
          </p>
          <Link
            className="btn-pill-charcoal min-h-12 w-full"
            href="/forgot-password"
          >
            Request a new reset link
          </Link>
        </div>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      description="Choose a new password to secure your CampusCare account."
      eyebrow="Account recovery"
      title="Set a new password"
    >
      <Suspense fallback={<ResetPasswordForm />}>
        <ResetPasswordContent />
      </Suspense>
    </AuthLayout>
  );
}
