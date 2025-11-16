"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/notes-api";

type Note = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export default function NotesPage() {
  const { data: session } = useSession();
  const accessToken = (session as any)?.accessToken as string | undefined;

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const loadNotes = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.list(accessToken);
      setNotes(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const handleCreate = async () => {
    if (!accessToken) {
      setError("Please sign in first.");
      return;
    }
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.create(accessToken, { title, content });
      setTitle("");
      setContent("");
      await loadNotes();
    } catch (err: any) {
      setError(err?.message ?? "Failed to save note");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!accessToken) return;
    const confirmed = window.confirm("Delete this note?");
    if (!confirmed) return;
    try {
      await api.remove(accessToken, id);
      await loadNotes();
    } catch (err: any) {
      setError(err?.message ?? "Failed to delete note");
    }
  };

  return (
    <AuthGuard>
      <AppShell title="Notes" description="Create and manage your study notes.">
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">New note</h2>
            <div className="mt-3 space-y-3">
              <input
                className="w-full rounded border border-slate-700 bg-slate-800 p-2 text-white focus:border-indigo-500 focus:outline-none"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                className="w-full rounded border border-slate-700 bg-slate-800 p-3 text-white focus:border-indigo-500 focus:outline-none"
                rows={5}
                placeholder="Write your note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              {error && (
                <p className="text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <button
                className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save note"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Your notes</h2>
              {loading && <p className="text-sm text-slate-400">Loading...</p>}
            </div>
            {!loading && notes.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">No notes yet. Create your first one!</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{note.title}</span>
                      <button
                        className="text-xs text-red-300 hover:text-red-200"
                        onClick={() => void handleDelete(note.id)}
                      >
                        Delete
                      </button>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-slate-300">{note.content}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Updated: {new Date(note.updatedAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
