
import { useState, type FormEvent } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../hooks/useAuth";
import { useLogin } from "../hooks/useLogin";

import { ApiError } from "../../../lib/api-client";

const inputClass =
  "h-12 w-full rounded-xl border border-app-border bg-white pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getLoginError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return error.message || "Email atau password salah.";
    }

    if (error.status === 403) {
      return "Akun kamu tidak memiliki akses.";
    }

    if (error.status === 429) {
      return "Terlalu banyak percobaan login. Coba kembali nanti.";
    }

    if (error.status >= 500) {
      return "Server sedang mengalami gangguan. Silakan coba kembali.";
    }

    return error.message;
  }

  return "Unable to sign in. Please try again.";
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { setAuthenticatedUser } = useAuth();
  const loginMutation = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const from = (
    location.state as {
      from?: { pathname?: string };
    } | null
  )?.from?.pathname ?? "/app/dashboard";

  function clearErrors() {
    setValidationError("");
    loginMutation.reset();
  }

  
async function handleSubmit(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  setValidationError("");
  loginMutation.reset();

  const normalizedEmail = email.trim().toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    setValidationError("Please enter a valid email address.");
    return;
  }

  if (password.length < 8) {
    setValidationError(
      "Password must contain at least 8 characters."
    );
    return;
  }

  try {
    // 1. Authenticate through backend.
    const response = await loginMutation.mutateAsync({
      email: normalizedEmail,
      password,
    });

    // 2. Get authenticated user from API response.
   const apiUser = response.data?.user;

    // 3. Validate user response.
    if (!apiUser?.id || !apiUser?.email || !apiUser?.name) {
      throw new Error(
        "Invalid user information received from server."
      );
    }

    // 4. Update global authentication state.
    setAuthenticatedUser({
      id: apiUser.id,
      name: apiUser.name,
      email: apiUser.email,
      avatarUrl: apiUser.avatarUrl ?? null,
      createdAt: apiUser.createdAt,
    });

    // 5. Redirect after successful authentication.
    navigate(from, { replace: true });

  } catch (error) {
    setValidationError(getLoginError(error));
  }
}


  const isPending = loginMutation.isPending;

  const errorMessage =
    validationError ||
    (loginMutation.error
      ? getLoginError(loginMutation.error)
      : "");

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your ZapTrack workspace and continue where you left off."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand-600 hover:text-brand-700"
          >
            Create account
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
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
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearErrors();
              }}
              placeholder="name@example.com"
              autoComplete="username"
              required
              disabled={isPending}
              className={inputClass}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-gray-700"
            >
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearErrors();
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              disabled={isPending}
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              disabled={isPending}
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Error */}
        {errorMessage && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs leading-5 text-red-600"
          >
            {errorMessage}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
