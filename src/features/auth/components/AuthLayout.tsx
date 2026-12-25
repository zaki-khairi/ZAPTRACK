
import type { ReactNode } from "react";
import { Zap, CheckCircle2, Clock3, LayoutDashboard } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Left Panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#171A35] p-10 text-white lg:flex xl:p-14">
        <div className="absolute -right-36 -top-32 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />

        <div className="absolute -bottom-40 -left-28 h-96 w-96 rounded-full bg-purple-500/20 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600">
            <Zap size={22} fill="currentColor" />
          </div>

          <span className="text-xl font-bold tracking-tight">
            ZapTrack
          </span>
        </div>

        {/* Hero */}
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Your productivity workspace
          </span>

          <h1 className="mt-7 text-4xl font-bold leading-tight xl:text-5xl">
            Organize your work.
            <br />
            <span className="text-indigo-300">
              Achieve more.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-indigo-100/65">
            Manage projects, organize tasks, and track your
            progress with a workspace designed to keep you focused.
          </p>

          {/* Decorative Dashboard Preview */}
          <div className="mt-10 max-w-md rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutDashboard size={18} className="text-indigo-300" />
                <span className="text-sm font-semibold">
                  Project Overview
                </span>
              </div>

              <span className="text-xs text-indigo-200/60">
                Preview
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100/60">
                  Projects
                </p>
                <p className="mt-2 text-2xl font-bold">06</p>
              </div>

              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100/60">
                  Completed
                </p>
                <p className="mt-2 text-2xl font-bold">35</p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-300" />
                <span className="text-xs text-indigo-100/80">
                  Track your project progress
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Clock3 size={18} className="text-indigo-300" />
                <span className="text-xs text-indigo-100/80">
                  Stay ahead of your deadlines
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-indigo-100/40">
          © {new Date().getFullYear()} ZapTrack. All rights reserved.
        </p>
      </section>

      {/* Right Panel */}
      <section className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand */}
          <div className="mb-10 flex items-center justify-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Zap size={22} fill="currentColor" />
            </div>

            <span className="text-xl font-bold tracking-tight text-gray-900">
              ZapTrack
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {description}
            </p>
          </div>

          {/* Demo Warning */}
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-semibold text-amber-800">
              Preview authentication
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              This is a frontend demo. Accounts are not verified and
              no password is stored or sent to a server.
            </p>
          </div>

          {children}

          {footer && (
            <div className="mt-7 text-center text-sm text-gray-500">
              {footer}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
