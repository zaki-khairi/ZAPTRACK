
import { useState, type FormEvent } from "react";

import { ArrowLeft, Mail, Send } from "lucide-react";

import { Link } from "react-router";

import { AuthLayout } from "../components/AuthLayout";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Preview only. No reset email is sent.
    setSubmitted(true);
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter your email address to start the password recovery process."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-2 font-semibold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft size={16} />
          Back to Sign In
        </Link>
      }
    >
      {submitted ? (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Mail size={21} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            Request form validated
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Your email address passed the preview validation.
            Password recovery is not connected to a backend yet,
            so no reset email has been sent.
          </p>

          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="name@example.com"
                autoComplete="email"
                required
                className="h-12 w-full rounded-xl border border-app-border bg-white pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <Send size={17} />
            Continue
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
