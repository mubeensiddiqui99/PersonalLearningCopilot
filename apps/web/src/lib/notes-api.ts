const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type NotePayload = {
  title: string;
  content: string;
  tags?: string[];
};

export const api = {
  async list(token: string) {
    const res = await fetch(`${apiBase}/notes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async create(token: string, payload: NotePayload) {
    const res = await fetch(`${apiBase}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async remove(token: string, id: string) {
    const res = await fetch(`${apiBase}/notes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};
