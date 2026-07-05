"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup } from "@/app/actions/auth";
import RadarChartComponent from "@/components/RadarChartComponent";
import { cloneDefaultDomains } from "@/lib/domains";

const PREVIEW_DOMAINS = cloneDefaultDomains();

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, undefined);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-5 lg:items-center">
        <section className="hidden lg:col-span-3 lg:block">
          <div className="select-none rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
            <RadarChartComponent
              domains={PREVIEW_DOMAINS}
              onSelectDomain={() => {}}
            />
            <p className="mt-2 text-center text-xs text-slate-500">
              Track skills across every domain of your life
            </p>
          </div>
        </section>

        <section className="lg:col-span-2">
          <form
            action={action}
            className="w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-6"
          >
            <h1 className="mb-6 text-xl font-bold tracking-tight">Sign up</h1>

            <div className="mb-4">
              <label htmlFor="username" className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                Username
              </label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                required
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
            </div>

            {state?.error && (
              <p className="mb-4 text-sm text-rose-400">{state.error}</p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-md bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-60"
            >
              {pending ? "Signing up..." : "Sign up"}
            </button>

            <p className="mt-4 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link href="/login" className="text-cyan-400 hover:underline">
                Log in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
