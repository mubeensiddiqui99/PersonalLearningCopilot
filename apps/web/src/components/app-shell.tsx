"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

type AppShellProps = {
  title?: string;
  description?: string;
  children: ReactNode;
};

export function AppShell({ title, description, children }: AppShellProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const user = session?.user;
  const navLinks = session
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/ingest", label: "Ingest" },
        { href: "/notes", label: "Notes" },
        { href: "/chat", label: "Chat" },
      ]
    : [
        { href: "/login", label: "Login" },
        { href: "/register", label: "Register" },
      ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-50">
      <div className="mx-auto flex max-w-7xl gap-8 px-6 py-10 lg:py-14">
        <aside className="sticky top-10 h-fit min-h-[80vh] w-72 shrink-0 self-start rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-2xl shadow-indigo-900/20 backdrop-blur">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-indigo-400">Profile</p>
            <p className="mt-2 text-base font-semibold text-white">
              {user?.name ?? user?.email ?? "Guest"}
            </p>
            <p className="text-xs text-slate-400">{user?.email ?? "Not signed in"}</p>
            {session && (
              <button
                className="mt-3 text-xs text-indigo-300 underline hover:text-white"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                Sign out
              </button>
            )}
          </div>

          <nav className="mt-6 space-y-1 text-sm">
            {navLinks.map((link) => {
              const active =
                pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block rounded-xl px-4 py-3 transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/40"
                      : "text-slate-200 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-slate-900/80 px-6 py-4 shadow-xl shadow-indigo-900/20">
            <div>
              {title && <h1 className="text-2xl font-semibold text-white">{title}</h1>}
              {description && <p className="text-sm text-slate-400">{description}</p>}
            </div>
            <div className="flex gap-3">
              <button
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-indigo-400 hover:text-white"
                onClick={() => router.back()}
              >
                ← Back
              </button>
              <Link
                href="/"
                className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                Home
              </Link>
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
