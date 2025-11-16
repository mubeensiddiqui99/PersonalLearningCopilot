"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { AppShell } from "@/components/app-shell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });

    setLoading(false);
    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    window.location.href = "/chat";
  }

  return (
    <AppShell title="Welcome" description="Preview the copilot and sign in when you're ready.">
      {!showForm ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-300">Your personal learning copilot</p>
                <h2 className="text-2xl font-semibold text-white">Study smarter with RAG + Gemini</h2>
                <p className="text-sm text-slate-400">
                  Upload notes, ask questions with citations, and keep a synced knowledge base.
                </p>
              </div>
              <button
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                onClick={() => setShowForm(true)}
              >
                Sign in to continue
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="text-lg font-semibold text-white">Ingest Text & Files</h3>
              <p className="text-sm text-slate-400">Add content to your knowledge base.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="text-lg font-semibold text-white">RAG Chat</h3>
              <p className="text-sm text-slate-400">Ask questions over your ingested notes.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="text-sm uppercase tracking-[0.2em] text-indigo-400">Documents (preview)</h3>
            <p className="mt-2 text-sm text-slate-400">
              Sign in to see your ingested documents, status, and chunks.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex w-full justify-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-white">Sign in</h1>
                <p className="text-sm text-slate-400">Access your copilot workspace.</p>
              </div>
              <button
                type="button"
                className="text-xs text-indigo-300 underline hover:text-white"
                onClick={() => setShowForm(false)}
              >
                Back to preview
              </button>
            </div>

            <label className="block text-sm text-slate-300">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
                required
              />
            </label>

            <label className="block text-sm text-slate-300">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
                required
              />
            </label>

            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded bg-indigo-600 py-2 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <p className="text-center text-sm text-slate-400">
              Don&apos;t have an account?{" "}
              <a href="/register" className="text-indigo-400 hover:text-indigo-300">
                Register
              </a>
            </p>
          </form>
        </div>
      )}
    </AppShell>
  );
}
