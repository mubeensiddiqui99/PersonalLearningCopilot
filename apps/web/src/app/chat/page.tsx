"use client";

import { useSession } from "next-auth/react";
import { FormEvent, useState } from "react";
import { askRag } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { api as notesApi } from "@/lib/notes-api";

export default function ChatPage() {
  const { data: session } = useSession();
  const accessToken = (session as any)?.accessToken as string | undefined;

  const [question, setQuestion] = useState("");
  const [collection, setCollection] = useState<string>("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<
    { documentId: string; chunkId: string; title: string; score: number; snippet: string }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) {
      setError("Please sign in first.");
      return;
    }
    setLoading(true);
    setError(null);
    setAnswer(null);
    setSources([]);
    setSaveMessage(null);
    setNoteSaved(false);
    try {
      const response = await askRag(question, accessToken, { collection: collection || undefined });
      setAnswer(response.answer);
      setSources(response.sources ?? []);
    } catch (err: any) {
      setError(err?.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard>
      <AppShell title="RAG Chat" description="Ask questions over your ingested documents.">
        <div className="flex flex-col gap-6">
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <label className="block text-sm text-slate-300">
              Your question
              <textarea
                className="mt-2 w-full rounded border border-slate-700 bg-slate-800 p-3 text-white focus:border-indigo-500 focus:outline-none"
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm text-slate-300">
              Collection filter (optional)
              <input
                className="mt-2 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
                placeholder="e.g. Math101"
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
              />
            </label>
            <button
              type="submit"
              className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Thinking..." : "Ask"}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Response</h2>
            {error && (
              <p className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </p>
            )}
            {answer ? (
              <div className="mt-2 space-y-3">
                <p className="whitespace-pre-wrap text-slate-200">{answer}</p>
                {!noteSaved && (
                  <div className="flex items-center gap-3">
                    <button
                      className="rounded border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:border-indigo-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={saving || !accessToken}
                      onClick={async () => {
                        if (!accessToken || !answer) return;
                        setSaving(true);
                        setSaveMessage(null);
                        try {
                          await notesApi.create(accessToken, {
                            title: question.slice(0, 80) || "Chat note",
                            content: `Q: ${question}\n\nA: ${answer}`,
                          });
                          setSaveMessage("Saved to notes.");
                          setNoteSaved(true);
                        } catch (err: any) {
                          setSaveMessage(err?.message ?? "Failed to save note.");
                        } finally {
                          setSaving(false);
                        }
                      }}
                    >
                      {saving ? "Saving..." : "Save to notes"}
                    </button>
                    {saveMessage && (
                      <span className="text-sm text-slate-400">{saveMessage}</span>
                    )}
                  </div>
                )}
                {sources.length > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                    <p className="text-sm font-semibold text-slate-200">Sources</p>
                    <ul className="mt-2 space-y-2">
                      {sources.map((src) => (
                        <li
                          key={src.chunkId}
                          className="rounded border border-slate-800 bg-slate-900/60 p-2 text-sm text-slate-200"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{src.title}</span>
                            <span className="text-xs text-slate-400">
                              score {src.score.toFixed(3)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{src.snippet}</p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            doc: {src.documentId} · chunk: {src.chunkId}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-400">Submit a question to see the answer.</p>
            )}
          </div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
