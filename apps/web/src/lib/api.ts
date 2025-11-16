const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type RagQueryResponse = {
  answer: string;
  sources: {
    documentId: string;
    chunkId: string;
    title: string;
    score: number;
    snippet: string;
  }[];
};

export type DocumentSummary = {
  id: string;
  title: string;
  collection?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  chunkCount: number;
};

export async function askRag(
  question: string,
  accessToken: string,
  opts?: { collection?: string | null }
) {
  const response = await fetch(`${apiBase}/rag/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ question, collection: opts?.collection ?? null }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "RAG query failed");
  }

  return (await response.json()) as RagQueryResponse;
}

export async function ingestText(
  accessToken: string,
  payload: { title: string; content: string }
) {
  const response = await fetch(`${apiBase}/rag/ingest/text`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Ingestion failed");
  }

  return response.json();
}

export async function ingestFile(accessToken: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${apiBase}/rag/ingest/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "File upload failed");
  }

  return response.json();
}

export async function listDocuments(accessToken: string) {
  const response = await fetch(`${apiBase}/rag/documents`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to list documents");
  }

  return (await response.json()) as DocumentSummary[];
}

export async function deleteDocument(accessToken: string, id: string) {
  const response = await fetch(`${apiBase}/rag/documents/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to delete document");
  }

  return response.json();
}

export async function setDocumentCollection(
  accessToken: string,
  id: string,
  collection: string | null
) {
  const response = await fetch(`${apiBase}/rag/documents/${id}/collection`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ collection }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to update collection");
  }

  return response.json();
}

export async function generateQuiz(
  accessToken: string,
  payload: { documentId?: string; numQuestions?: number }
) {
  const response = await fetch(`${apiBase}/rag/quiz`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to generate quiz");
  }

  return response.json() as Promise<{
    questions: { question: string; options?: string[]; answer?: string; explanation?: string }[];
    message?: string;
  }>;
}
