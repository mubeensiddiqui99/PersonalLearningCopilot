/* eslint-disable react/jsx-no-comment-textnodes */
"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const features = [
  {
    title: "RAG Copilot",
    description:
      "Ask focused questions over your uploaded notes and get Gemini-backed answers with citations.",
  },
  {
    title: "Smart Notes",
    description:
      "Create, organize, and sync notes that double as knowledge sources for retrieval.",
  },
  {
    title: "Study Planner",
    description:
      "Track exam timelines, weak topics, and get AI-generated revision paths.",
  },
];

export default function Home() {
  return (
    <AppShell
      title="Home"
      description="Navigate the copilot. Use the sidebar to jump to chat, ingest, or dashboard."
    >
      <section className="space-y-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-10 text-center shadow-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-indigo-400">
          Personal Learning Copilot
        </p>
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
          A free, end-to-end AI study companion built with Next.js + NestJS.
        </h1>
        <p className="text-lg text-slate-300 sm:text-xl">
          Upload materials, chat with your syllabus, generate notes, and plan
          revisions — powered by a custom RAG pipeline and Gemini.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/login"
            className="w-full rounded-full bg-indigo-600 px-6 py-3 text-center text-lg font-medium text-white transition hover:bg-indigo-500 sm:w-auto"
          >
            Sign in to preview
          </Link>
          <Link
            href="/docs/architecture"
            className="w-full rounded-full border border-slate-600 px-6 py-3 text-center text-lg font-medium text-slate-200 transition hover:border-slate-400 sm:w-auto"
          >
            View architecture
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        {features.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg"
          >
            <h2 className="text-xl font-semibold text-white">
              {feature.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300">{feature.description}</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
