import assert from "node:assert/strict";
import test from "node:test";
import {
  clearStaleSupabaseAuthCookies,
  getSessionSafely,
  getUserSafely,
  isStaleRefreshTokenError,
} from "../lib/auth/supabase-auth.js";

test("getUserSafely treats a returned missing refresh token as signed out", async () => {
  const supabase = {
    auth: {
      async getUser() {
        return {
          data: { user: { id: "stale-user" } },
          error: {
            name: "AuthApiError",
            code: "refresh_token_not_found",
            message: "Refresh Token Not Found",
          },
        };
      },
    },
  };

  assert.deepEqual(await getUserSafely(supabase), {
    user: null,
    error: null,
    staleRefreshToken: true,
  });
});

test("getUserSafely catches a thrown invalid grant error", async () => {
  const supabase = {
    auth: {
      async getUser() {
        throw Object.assign(new Error("Refresh token rejected"), {
          name: "AuthApiError",
          code: "invalid_grant",
        });
      },
    },
  };

  assert.deepEqual(await getUserSafely(supabase), {
    user: null,
    error: null,
    staleRefreshToken: true,
  });
});

test("getSessionSafely treats a stale refresh token as an empty session", async () => {
  const supabase = {
    auth: {
      async getSession() {
        throw Object.assign(new Error("Invalid Refresh Token"), {
          name: "AuthApiError",
          code: "refresh_token_not_found",
        });
      },
    },
  };

  assert.deepEqual(await getSessionSafely(supabase), {
    session: null,
    error: null,
    staleRefreshToken: true,
  });
});

test("stale refresh detection accepts the Invalid Refresh Token message", () => {
  assert.equal(
    isStaleRefreshTokenError(new Error("Invalid Refresh Token: token missing")),
    true,
  );
  assert.equal(isStaleRefreshTokenError(new Error("Network unavailable")), false);
});

test("getUserSafely rethrows unrelated auth failures", async () => {
  const failure = new Error("Network unavailable");
  const supabase = {
    auth: {
      async getUser() {
        throw failure;
      },
    },
  };

  await assert.rejects(getUserSafely(supabase), (error) => error === failure);
});

test("stale auth cookie cleanup removes sb auth chunks but preserves other cookies", () => {
  const values = new Map([
    ["sb-campus-auth-token", "stale"],
    ["sb-campus-auth-token.0", "stale-chunk"],
    ["sb-campus-auth-token-code-verifier", "stale-verifier"],
    ["sb-other-cookie", "keep"],
    ["theme", "light"],
  ]);
  const requestCookies = {
    getAll: () => [...values].map(([name, value]) => ({ name, value })),
    delete: (name) => values.delete(name),
  };
  const expiredCookies = [];
  const responseCookies = {
    set: (name, value, options) => expiredCookies.push({ name, value, options }),
  };

  const names = clearStaleSupabaseAuthCookies(
    requestCookies,
    responseCookies,
  );

  assert.deepEqual(names, [
    "sb-campus-auth-token",
    "sb-campus-auth-token.0",
    "sb-campus-auth-token-code-verifier",
  ]);
  assert.deepEqual([...values.keys()], ["sb-other-cookie", "theme"]);
  assert.deepEqual(
    expiredCookies.map(({ name, value, options }) => ({
      name,
      value,
      maxAge: options.maxAge,
      path: options.path,
    })),
    names.map((name) => ({
      name,
      value: "",
      maxAge: 0,
      path: "/",
    })),
  );
});
