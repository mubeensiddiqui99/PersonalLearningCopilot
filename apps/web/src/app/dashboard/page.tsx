"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { DocumentSummary, listDocuments } from "@/lib/api";

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const accessToken = (session as any)?.accessToken as string | undefined;

  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    setLoadingDocs(true);
    setDocError(null);
    listDocuments(accessToken)
      .then((data) => setDocs(data))
      .catch((err) => setDocError(err?.message ?? "Failed to load documents"))
      .finally(() => setLoadingDocs(false));
  }, [accessToken]);

  return (
    <AuthGuard>
      <AppShell
        title="Dashboard"
        description="Quick links and a snapshot of your ingested documents."
      >
        <div className="flex flex-col gap-6">
          <header className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div>
              <p className="text-sm text-slate-400">Welcome back</p>
              <h1 className="text-2xl font-semibold text-white">{user?.name ?? user?.email}</h1>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-slate-500"
            >
              Sign out
            </button>
          </header>

          <section className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/ingest"
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-indigo-500"
            >
              <h2 className="text-lg font-semibold text-white">Ingest Text</h2>
              <p className="text-sm text-slate-400">Add content to your knowledge base.</p>
            </Link>
            <Link
              href="/chat"
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-indigo-500"
            >
              <h2 className="text-lg font-semibold text-white">RAG Chat</h2>
              <p className="text-sm text-slate-400">Ask questions over your ingested notes.</p>
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-slate-300">
            <h3 className="text-sm uppercase tracking-[0.2em] text-indigo-400">Documents</h3>
            {loadingDocs && <p className="mt-2 text-sm text-slate-400">Loading...</p>}
            {docError && (
              <p className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {docError}
              </p>
            )}
            {!loadingDocs && !docError && docs.length === 0 && (
              <p className="mt-2 text-sm text-slate-400">No documents yet. Ingest some text.</p>
            )}
            <ul className="mt-3 space-y-2">
              {docs.map((doc) => (
                <li
                  key={doc.id}
                  className="rounded border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{doc.title}</span>
                    <span className="text-xs uppercase text-slate-400">{doc.status}</span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Chunks: {doc.chunkCount} • Created: {new Date(doc.createdAt).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
