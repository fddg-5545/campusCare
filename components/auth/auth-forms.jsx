"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  registerAction,
  requestPasswordResetAction,
  signInAction,
  updatePasswordAction,
} from "@/lib/actions/auth";

const initialState = { fieldErrors: {} };

const inputClassName =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-text outline-none transition placeholder:text-slate-400 focus:border-[#0F766E] focus:ring-4 focus:ring-[#0F766E]/10 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/10";

function Field({ id, label, error, hint, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-text" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? (
        <p className="text-xs leading-5 text-[#71817b]" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs leading-5 text-[#b83232]" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function FormFeedback({ state }) {
  if (state.error) {
    return (
      <p
        aria-live="assertive"
        className="rounded-xl border border-[#f1d2d2] bg-[#fff7f7] px-4 py-3 text-sm leading-5 text-[#a62d2d]"
        role="alert"
      >
        {state.error}
      </p>
    );
  }

  if (state.message) {
    return (
      <p
        aria-live="polite"
        className="rounded-xl border border-[#d5eadf] bg-[#f2faf6] px-4 py-3 text-sm leading-5 text-[#286b50]"
        role="status"
      >
        {state.message}
      </p>
    );
  }

  return null;
}

function SubmitButton({ children, pendingLabel }) {
  const { pending } = useFormStatus();

  return (
    <button
      className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0F766E] px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(15,118,110,0.2)] transition-colors hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:cursor-wait disabled:opacity-70"
      disabled={pending}
      type="submit"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

function PasswordConfirmation({ error }) {
  return (
    <Field
      error={error}
      id="passwordConfirmation"
      label="Confirm password"
    >
      <input
        aria-describedby={error ? "passwordConfirmation-error" : undefined}
        aria-invalid={Boolean(error)}
        autoComplete="new-password"
        className={inputClassName}
        id="passwordConfirmation"
        name="passwordConfirmation"
        required
        type="password"
      />
    </Field>
  );
}

function getPasswordStrength(password) {
  return [
    password.length >= 10,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
  ].filter(Boolean).length;
}

export function LoginForm({ callbackError }) {
  const [state, action] = useActionState(signInAction, initialState);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [values, setValues] = useState({ email: "", password: "" });
  const updateValue = (event) => {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
  };
  const callbackMessage =
    callbackError === "profile"
      ? "Your email is confirmed, but your campus profile is not ready. Please contact campus support."
      : callbackError
        ? "We couldn't complete that sign-in link. Request a fresh link or sign in again."
        : null;

  return (
    <form action={action} className="space-y-5">
      {callbackMessage ? (
        <p
          aria-live="assertive"
          className="rounded-xl border border-[#f1d2d2] bg-[#fff7f7] px-4 py-3 text-sm leading-5 text-[#a62d2d]"
          role="alert"
        >
          {callbackMessage}
        </p>
      ) : null}
      <FormFeedback state={state} />
      <Field
        error={state.fieldErrors?.email}
        id="email"
        label="College email"
      >
        <input
          aria-describedby={
            state.fieldErrors?.email ? "email-error" : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.email)}
          autoComplete="email"
          className={inputClassName}
          id="email"
          name="email"
          onChange={updateValue}
          placeholder="you@college.edu.in"
          required
          type="email"
          value={values.email}
        />
      </Field>
      <Field
        error={state.fieldErrors?.password}
        id="password"
        label="Password"
      >
        <div className="relative">
          <input
            aria-describedby={
              state.fieldErrors?.password ? "password-error" : undefined
            }
            aria-invalid={Boolean(state.fieldErrors?.password)}
            autoComplete="current-password"
            className={`${inputClassName} pr-12`}
            id="password"
            name="password"
            onChange={updateValue}
            required
            type={passwordVisible ? "text" : "password"}
            value={values.password}
          />
          <button
            aria-controls="password"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-1 flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[#71817b] hover:text-[#32443e] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1f9d74]"
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            {passwordVisible ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )}
          </button>
        </div>
      </Field>
      <div className="-mt-2 flex justify-end">
        <Link
          className="rounded text-sm font-semibold text-[#1f9d74] hover:text-[#187f5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f9d74]"
          href="/forgot-password"
        >
          Forgot password?
        </Link>
      </div>
      <SubmitButton pendingLabel="Signing in...">Sign in</SubmitButton>
    </form>
  );
}

export function RegistrationForm() {
  const [state, action] = useActionState(registerAction, initialState);
  const [values, setValues] = useState({
    fullName: "",
    collegeEmail: "",
    collegeId: "",
    phone: "",
    departmentOrHostel: "",
    password: "",
    passwordConfirmation: "",
  });
  const passwordStrength = getPasswordStrength(values.password);
  const strengthLabels = ["Add a password", "Needs work", "Good", "Strong"];
  const strengthColors = ["bg-slate-200", "bg-danger", "bg-warning", "bg-primary"];
  const updateValue = (event) => {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
  };

  if (state.success) {
    return (
      <div className="space-y-5">
        <FormFeedback state={state} />
        <Link
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          href="/login"
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <FormFeedback state={state} />
      <Field
        error={state.fieldErrors?.fullName}
        id="fullName"
        label="Full name"
      >
        <input
          aria-describedby={
            state.fieldErrors?.fullName ? "fullName-error" : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.fullName)}
          autoComplete="name"
          className={inputClassName}
          id="fullName"
          maxLength={100}
          name="fullName"
          onChange={updateValue}
          placeholder="Your name as registered with campus"
          required
          value={values.fullName}
        />
      </Field>
      <Field
        error={state.fieldErrors?.collegeEmail}
        id="collegeEmail"
        label="College email"
      >
        <input
          aria-describedby={
            state.fieldErrors?.collegeEmail ? "collegeEmail-error" : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.collegeEmail)}
          autoComplete="email"
          className={inputClassName}
          id="collegeEmail"
          name="collegeEmail"
          onChange={updateValue}
          placeholder="you@college.edu.in"
          required
          type="email"
          value={values.collegeEmail}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          error={state.fieldErrors?.collegeId}
          id="collegeId"
          label="College ID"
        >
          <input
            aria-describedby={
              state.fieldErrors?.collegeId ? "collegeId-error" : undefined
            }
            aria-invalid={Boolean(state.fieldErrors?.collegeId)}
            autoComplete="off"
            className={inputClassName}
            id="collegeId"
            maxLength={64}
            name="collegeId"
            onChange={updateValue}
            required
            value={values.collegeId}
          />
        </Field>
        <Field error={state.fieldErrors?.phone} id="phone" label="Mobile number">
          <input
            aria-describedby={state.fieldErrors?.phone ? "phone-error" : undefined}
            aria-invalid={Boolean(state.fieldErrors?.phone)}
            autoComplete="tel"
            className={inputClassName}
            id="phone"
            name="phone"
            onChange={updateValue}
            placeholder="+91 98765 43210"
            required
            type="tel"
            value={values.phone}
          />
        </Field>
      </div>
      <Field
        error={state.fieldErrors?.departmentOrHostel}
        id="departmentOrHostel"
        label="Department or hostel"
      >
        <input
          aria-describedby={
            state.fieldErrors?.departmentOrHostel
              ? "departmentOrHostel-error"
              : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.departmentOrHostel)}
          autoComplete="organization-title"
          className={inputClassName}
          id="departmentOrHostel"
          maxLength={120}
          name="departmentOrHostel"
          onChange={updateValue}
          placeholder="For example, Computer Science or Hostel Block A"
          required
          value={values.departmentOrHostel}
        />
      </Field>
      <Field
        error={state.fieldErrors?.password}
        hint="At least 10 characters, including uppercase, lowercase, and a number."
        id="password"
        label="Password"
      >
        <input
          aria-describedby={
            state.fieldErrors?.password ? "password-error" : "password-hint"
          }
          aria-invalid={Boolean(state.fieldErrors?.password)}
          autoComplete="new-password"
          className={inputClassName}
          id="password"
          name="password"
          onChange={updateValue}
          required
          type="password"
          value={values.password}
        />
        <div
          aria-label={`Password strength: ${strengthLabels[passwordStrength]}`}
          aria-valuemax={3}
          aria-valuemin={0}
          aria-valuenow={passwordStrength}
          className="mt-2"
          role="meter"
        >
          <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((level) => (
              <span
                className={`h-1.5 rounded-full ${
                  passwordStrength >= level ? strengthColors[passwordStrength] : "bg-slate-200"
                }`}
                key={level}
              />
            ))}
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-muted-text" aria-live="polite">
            {strengthLabels[passwordStrength]}
          </p>
        </div>
      </Field>
      <Field
        error={state.fieldErrors?.passwordConfirmation}
        id="passwordConfirmation"
        label="Confirm password"
      >
        <input
          aria-describedby={
            state.fieldErrors?.passwordConfirmation
              ? "passwordConfirmation-error"
              : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.passwordConfirmation)}
          autoComplete="new-password"
          className={inputClassName}
          id="passwordConfirmation"
          name="passwordConfirmation"
          onChange={updateValue}
          required
          type="password"
          value={values.passwordConfirmation}
        />
      </Field>
      <SubmitButton pendingLabel="Creating account...">
        Create account
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(
    requestPasswordResetAction,
    initialState,
  );

  if (state.success) {
    return (
      <div className="space-y-5">
        <FormFeedback state={state} />
        <Link
          className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[#dce7e2] bg-white px-5 text-sm font-semibold text-[#32443e] transition-colors hover:bg-[#f7faf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f9d74]"
          href="/login"
        >
          Return to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <FormFeedback state={state} />
      <Field error={state.fieldErrors?.email} id="email" label="College email">
        <input
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          aria-invalid={Boolean(state.fieldErrors?.email)}
          autoComplete="email"
          className={inputClassName}
          id="email"
          name="email"
          placeholder="you@college.edu.in"
          required
          type="email"
        />
      </Field>
      <SubmitButton pendingLabel="Sending link...">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePasswordAction, initialState);

  if (state.success) {
    return (
      <div className="space-y-5">
        <FormFeedback state={state} />
        <Link
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#1f9d74] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#187f5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f9d74]"
          href="/login"
        >
          Sign in with new password
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <FormFeedback state={state} />
      <Field
        error={state.fieldErrors?.password}
        hint="At least 10 characters, including uppercase, lowercase, and a number."
        id="password"
        label="New password"
      >
        <input
          aria-describedby={
            state.fieldErrors?.password ? "password-error" : "password-hint"
          }
          aria-invalid={Boolean(state.fieldErrors?.password)}
          autoComplete="new-password"
          className={inputClassName}
          id="password"
          name="password"
          required
          type="password"
        />
      </Field>
      <PasswordConfirmation error={state.fieldErrors?.passwordConfirmation} />
      <SubmitButton pendingLabel="Updating password...">
        Update password
      </SubmitButton>
    </form>
  );
}
