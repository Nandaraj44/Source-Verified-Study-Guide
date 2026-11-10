import { randomUUID } from "node:crypto";
import { pool } from "@workspace/db";
import { GetWorkspaceResponse } from "@workspace/api-zod";
import { z } from "zod";

export type Workspace = z.infer<typeof GetWorkspaceResponse>;
export type Source = Workspace["sources"][number];
export type Item = Workspace["items"][number];

const exampleFacts = [
  ["Neuroplasticity", "Neuroplasticity is the brain's ability to reorganize itself by forming new neural connections throughout life.", "What is neuroplasticity?", "The brain's ability to reorganize itself by forming new neural connections throughout life."],
  ["Spaced repetition", "Spaced repetition strengthens long-term retention by reviewing information at increasing intervals.", "How does spaced repetition strengthen retention?", "By reviewing information at increasing intervals."],
  ["Active recall", "Active recall involves retrieving information from memory rather than passively rereading it.", "What distinguishes active recall from rereading?", "Active recall retrieves information from memory; rereading is passive."],
  ["The hippocampus", "The hippocampus plays a critical role in forming new declarative memories.", "Which brain structure plays a critical role in forming new declarative memories?", "The hippocampus."],
  ["Sleep and memory", "During sleep, the brain consolidates newly acquired information into more stable long-term memories.", "Explain the role of sleep in memory.", "During sleep, newly acquired information is consolidated into more stable long-term memories."],
  ["Interleaving", "Interleaving means mixing different topics or problem types within a single study session.", "How would you use interleaving in a study session?", "Mix different topics or problem types within the same session."],
];

export function exampleWorkspace(): Workspace {
  const sourceId = randomUUID();
  const createdAt = new Date().toISOString();
  return summarize({
    sources: [{ id: sourceId, title: "The science of learning", isExample: true, createdAt,
      content: "COGNITIVE PSYCHOLOGY · LECTURE 04\n\nLearning, memory & the brain\n\n" + exampleFacts.map(f => f[1]).join("\n\n"),
      concepts: exampleFacts.map(f => f[0]) }],
    items: exampleFacts.map((f, i) => ({
      id: randomUUID(), sourceId, kind: i < 4 ? "flashcard" : "quiz",
      concept: f[0], question: f[2], answer: f[3], sourceQuote: f[1], status: "pending", createdAt,
    })),
    summary: { sources: 1, pending: 6, approved: 0, concepts: 6 },
  });
}

export function summarize(w: Workspace): Workspace {
  w.summary = {
    sources: w.sources.length,
    pending: w.items.filter(i => i.status === "pending").length,
    approved: w.items.filter(i => i.status === "approved").length,
    concepts: new Set(w.sources.flatMap(s => s.concepts)).size,
  };
  return w;
}

export async function readWorkspace(id: string): Promise<Workspace> {
  await pool.query("INSERT INTO study_workspaces (id, payload) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING", [id, JSON.stringify(exampleWorkspace())]);
  const result = await pool.query("SELECT payload FROM study_workspaces WHERE id = $1", [id]);
  return GetWorkspaceResponse.parse(summarize(result.rows[0].payload));
}

export async function changeWorkspace<T>(id: string, change: (w: Workspace) => T): Promise<T> {
  await readWorkspace(id);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query("SELECT payload FROM study_workspaces WHERE id = $1 FOR UPDATE", [id]);
    const workspace = GetWorkspaceResponse.parse(result.rows[0].payload);
    const output = change(workspace);
    await client.query("UPDATE study_workspaces SET payload = $2, updated_at = now() WHERE id = $1", [id, JSON.stringify(summarize(workspace))]);
    await client.query("COMMIT");
    return output;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
