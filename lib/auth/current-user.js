import { createClient } from "@/lib/supabase/server";
import {
  lookupProfileByUserId,
  ProfileLookupError,
} from "@/lib/auth/profile";
import { getSessionSafely, getUserSafely } from "@/lib/auth/supabase-auth";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    user,
    error: userError,
    staleRefreshToken,
  } = await getUserSafely(supabase);

  if (staleRefreshToken) {
    return { session: null, profile: null, role: null };
  }

  if (userError && userError.name !== "AuthSessionMissingError") {
    throw userError;
  }

  if (!user) {
    return { session: null, profile: null, role: null };
  }

  const {
    session,
    error: sessionError,
    staleRefreshToken: staleSessionRefreshToken,
  } = await getSessionSafely(supabase);

  if (staleSessionRefreshToken) {
    return { session: null, profile: null, role: null };
  }

  if (sessionError) {
    throw sessionError;
  }

  const { profile, error: profileError } = await lookupProfileByUserId(
    supabase,
    user.id,
  );

  if (profileError) {
    throw new ProfileLookupError(profileError);
  }

  if (profile && profile.active === false) {
    return {
      session,
      profile,
      role: null,
    };
  }

  return {
    session,
    profile,
    role: profile?.role ?? null,
  };
}
