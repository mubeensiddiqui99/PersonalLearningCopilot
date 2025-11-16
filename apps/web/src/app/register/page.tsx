"use client";

import { FormEvent, useState } from "react";
import { AppShell } from "@/components/app-shell";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch(`${apiBase}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      if (!response.ok) throw new Error("Registration failed");
      setMessage({ type: "success", text: "Account created! Go to login." });
      setEmail("");
      setPassword("");
      setName("");
    } catch (error) {
      setMessage({ type: "error", text: "Could not create account. Try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Register" description="Create your account to start chatting and ingesting.">
      <div className="flex w-full justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl"
        >
          <div className="text-center">
            <p className="text-sm uppercase tracking-[0.2em] text-indigo-400">Join</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">Create your account</h1>
            <p className="text-sm text-slate-400">These credentials go to your Supabase Postgres.</p>
          </div>

          <label className="block text-sm text-slate-300">
            Full name
            <input
              type="text"
              className="mt-2 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Samantha Lee"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              className="mt-2 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Password
            <input
              type="password"
              className="mt-2 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              placeholder="********"
            />
          </label>

          {message && (
            <p
              className={`rounded border px-3 py-2 text-sm ${
                message.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
              role="alert"
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded bg-indigo-600 py-2 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create account"}
          </button>

          <p className="text-center text-sm text-slate-400">
            Already have an account?{" "}
            <a href="/login" className="text-indigo-400 hover:text-indigo-300">
              Sign in
            </a>
          </p>
        </form>
      </div>
    </AppShell>
  );
}
