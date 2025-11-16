"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  ingestFile,
  listDocuments,
  deleteDocument,
  setDocumentCollection,
  generateQuiz,
  DocumentSummary,
} from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";

export default function IngestPage() {
  const { data: session } = useSession();
  const accessToken = (session as any)?.accessToken as string | undefined;

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [collectionFilter, setCollectionFilter] = useState("");
  const [quizDocId, setQuizDocId] = useState<string | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<
    { question: string; options?: string[]; answer?: string; explanation?: string }[]
  >([]);

  const refreshDocs = async () => {
    if (!accessToken) return;
    setDocsLoading(true);
    setDocsError(null);
    try {
      const data = await listDocuments(accessToken);
      setDocs(data);
    } catch (err: any) {
      setDocsError(err?.message ?? "Could not load documents");
    } finally {
      setDocsLoading(false);
    }
  };

  useEffect(() => {
    void refreshDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  async function handleFileUpload(file: File) {
    if (!accessToken) {
      setMessage({ type: "error", text: "Please sign in first." });
      return;
    }
    const allowed = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      setMessage({
        type: "error",
        text: "Only PDF, PNG/JPG, and DOC/DOCX files are allowed.",
      });
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      await ingestFile(accessToken, file);
      setMessage({ type: "success", text: "File uploaded and ingested!" });
      void refreshDocs();
    } catch (error: any) {
      setMessage({ type: "error", text: error?.message ?? "File upload failed." });
    } finally {
      setUploading(false);
    }
  }

  return (
    <AuthGuard>
      <AppShell
        title="Ingest"
        description="Upload PDFs, images (PNG/JPG), or DOC/DOCX files to add content to your personal knowledge base."
      >
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Upload a file</h2>
            <p className="text-sm text-slate-400">
              Only PDF, PNG/JPG, and DOC/DOCX files are allowed. Max size depends on your backend limits.
            </p>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,application/pdf,image/png,image/jpeg,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="mt-3 block w-full text-sm text-slate-200 file:mr-4 file:rounded file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white hover:file:bg-indigo-500"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
            {uploading && <p className="mt-2 text-sm text-slate-400">Uploading...</p>}
            {message && (
              <p
                className={`mt-3 rounded border px-3 py-2 text-sm ${
                  message.type === "success"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {message.text}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-300">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">Your documents</h2>
              <div className="flex items-center gap-2">
                <input
                  className="w-44 rounded border border-slate-700 bg-slate-800 p-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="Filter by collection"
                  value={collectionFilter}
                  onChange={(e) => setCollectionFilter(e.target.value)}
                />
                <button
                  className="text-sm text-indigo-300 hover:text-indigo-200"
                  onClick={() => void refreshDocs()}
                  disabled={docsLoading}
                >
                  {docsLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>
            {docsError && (
              <p className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {docsError}
              </p>
            )}
            {docs.length === 0 && !docsLoading ? (
              <p className="mt-2 text-sm text-slate-400">No documents ingested yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {docs
                  .filter((doc) =>
                    collectionFilter
                      ? (doc.collection ?? "").toLowerCase().includes(collectionFilter.toLowerCase())
                      : true
                  )
                  .map((doc) => (
                    <li
                      key={doc.id}
                      className="rounded border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm text-slate-200"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block truncate font-medium text-white">{doc.title}</span>
                          <span className="text-xs text-slate-400">
                            {doc.collection ? `Collection: ${doc.collection}` : "No collection"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs uppercase tracking-wide text-slate-400">{doc.status}</span>
                          <input
                            className="w-24 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-white focus:border-indigo-500 focus:outline-none"
                            placeholder="Set collection"
                            defaultValue={doc.collection ?? ""}
                            onBlur={async (e) => {
                              if (!accessToken) return;
                              try {
                                await setDocumentCollection(accessToken, doc.id, e.target.value.trim() || null);
                                await refreshDocs();
                              } catch (err: any) {
                                setMessage({ type: "error", text: err?.message ?? "Update failed." });
                              }
                            }}
                          />
                          <button
                            className="text-xs text-indigo-300 hover:text-indigo-200"
                            disabled={quizLoading && quizDocId === doc.id}
                            onClick={async () => {
                              if (!accessToken) return;
                              setQuizDocId(doc.id);
                              setQuizLoading(true);
                              setQuizError(null);
                              setQuizQuestions([]);
                              try {
                                const res = await generateQuiz(accessToken, { documentId: doc.id, numQuestions: 5 });
                                setQuizQuestions(res.questions ?? []);
                              } catch (err: any) {
                                setQuizError(err?.message ?? "Failed to generate quiz.");
                              } finally {
                                setQuizLoading(false);
                              }
                            }}
                          >
                            {quizLoading && quizDocId === doc.id ? "Generating..." : "Generate quiz"}
                          </button>
                          <button
                            className="text-xs text-red-300 hover:text-red-200"
                            disabled={deletingId === doc.id}
                            onClick={async () => {
                              if (!accessToken) return;
                              const confirmed = window.confirm("Delete this document and its chunks?");
                              if (!confirmed) return;
                              setDeletingId(doc.id);
                              try {
                                await deleteDocument(accessToken, doc.id);
                                await refreshDocs();
                              } catch (err: any) {
                                setMessage({ type: "error", text: err?.message ?? "Delete failed." });
                              } finally {
                                setDeletingId(null);
                              }
                            }}
                          >
                            {deletingId === doc.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                      <div className="text-xs text-slate-400">
                        {doc.chunkCount} chunk{doc.chunkCount === 1 ? "" : "s"} •{" "}
                        {new Date(doc.createdAt).toLocaleString()}
                      </div>
                    </li>
                  ))}
              </ul>
            )}
            <p className="mt-3 text-sm">
              After ingestion, open <a href="/chat" className="text-indigo-400 hover:text-indigo-300">/chat</a> to
              ask questions. Answers include citations to the matched chunks.
            </p>
          </div>

          {(quizLoading || quizQuestions.length > 0 || quizError) && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-semibold text-white">Quiz preview</h2>
              {quizLoading && <p className="mt-2 text-sm text-slate-400">Generating quiz...</p>}
              {quizError && (
                <p className="mt-2 text-sm text-red-400" role="alert">
                  {quizError}
                </p>
              )}
              <ul className="mt-3 space-y-3">
                {quizQuestions.map((q, idx) => (
                  <li
                    key={idx}
                    className="rounded border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200"
                  >
                    <p className="font-semibold text-white">
                      {idx + 1}. {q.question}
                    </p>
                    {q.options && (
                      <ul className="mt-1 list-disc pl-5 text-slate-300">
                        {q.options.map((opt, i) => (
                          <li key={i}>{opt}</li>
                        ))}
                      </ul>
                    )}
                    {q.answer && (
                      <p className="mt-1 text-xs text-emerald-300">
                        Answer: {q.answer}
                      </p>
                    )}
                    {q.explanation && (
                      <p className="text-xs text-slate-400">Explanation: {q.explanation}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </AppShell>
    </AuthGuard>
  );
}
