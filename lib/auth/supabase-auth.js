function isStaleRefreshTokenError(error) {
  const message = typeof error?.message === "string" ? error.message : "";

  return (
    error?.code === "refresh_token_not_found" ||
    error?.code === "invalid_grant" ||
    /invalid refresh token/i.test(message)
  );
}

async function getAuthValueSafely(request, valueKey) {
  try {
    const { data, error } = await request();

    if (isStaleRefreshTokenError(error)) {
      return { value: null, error: null, staleRefreshToken: true };
    }

    return {
      value: data?.[valueKey] ?? null,
      error,
      staleRefreshToken: false,
    };
  } catch (error) {
    if (isStaleRefreshTokenError(error)) {
      return { value: null, error: null, staleRefreshToken: true };
    }

    throw error;
  }
}

export async function getUserSafely(supabase) {
  const result = await getAuthValueSafely(
    () => supabase.auth.getUser(),
    "user",
  );

  return {
    user: result.value,
    error: result.error,
    staleRefreshToken: result.staleRefreshToken,
  };
}

export async function getSessionSafely(supabase) {
  const result = await getAuthValueSafely(
    () => supabase.auth.getSession(),
    "session",
  );

  return {
    session: result.value,
    error: result.error,
    staleRefreshToken: result.staleRefreshToken,
  };
}

export function clearStaleSupabaseAuthCookies(
  requestCookies,
  responseCookies,
  cookieNames,
) {
  const names =
    cookieNames ??
    requestCookies
      .getAll()
      .map(({ name }) => name)
      .filter((name) => name.startsWith("sb-") && name.includes("-auth-token"));

  for (const name of names) {
    requestCookies.delete(name);
    responseCookies?.set(name, "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
  }

  return names;
}

export { isStaleRefreshTokenError };
