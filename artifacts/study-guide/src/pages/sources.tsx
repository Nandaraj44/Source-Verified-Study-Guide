import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, FileUp, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { useCreateSource, useDeleteSource, useGenerateItems } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ErrorPanel, LoadingSkeleton, PageHeader } from "@/components/shell";
import { useToast } from "@/hooks/use-toast";
import { errorMessage, useInvalidateWorkspace, useWorkspace, type Source } from "@/lib/workspace";
import { cn } from "@/lib/utils";

export default function SourcesPage() {
  const { data, isLoading, error, refetch } = useWorkspace();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "mine" | "example">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.sources ?? []).filter((s) =>
      (kind === "all" || (kind === "example" ? s.isExample : !s.isExample)) &&
      (!q || s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q) || s.concepts.some((c) => c.toLowerCase().includes(q))));
  }, [data, query, kind]);

  const selected = data?.sources.find((s) => s.id === selectedId) ?? null;

  return (
    <div className="px-4 md:px-10 py-8 md:py-12 max-w-6xl">
      <PageHeader eyebrow="Library" title="Your notes, the only authority."
        aside={<button onClick={() => setCreating(true)} data-testid="button-new-source"
          className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2.5 text-sm font-medium shadow-[0_8px_20px_-10px_hsl(var(--vermilion))] transition-transform hover:-translate-y-0.5 active:scale-[0.97]">
          <Plus className="h-4 w-4" /> New source</button>}>
        Paste notes or open a .txt or .md file. Margin drafts from these words alone, and quotes them back to you.
      </PageHeader>

      {isLoading ? <LoadingSkeleton /> : error ? <ErrorPanel message={errorMessage(error)} onRetry={() => refetch()} /> : data && (
        selected ? <SourceDetail source={selected} onBack={() => setSelectedId(null)} /> : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, text, or concepts" className="pl-9 bg-card" data-testid="input-search" />
              </div>
              <div className="inline-flex rounded-md border bg-card p-1">
                {(["all", "mine", "example"] as const).map((k) => (
                  <button key={k} onClick={() => setKind(k)} data-testid={`filter-${k}`}
                    className={cn("rounded px-3 py-1.5 text-sm capitalize transition-colors", kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                    {k === "mine" ? "My notes" : k === "example" ? "Examples" : "All"}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-lg border border-dashed bg-card/60 px-6 py-16 text-center rise" data-testid="empty-sources">
                <p className="font-display text-2xl">{data.sources.length ? "No notes match that." : "An empty desk."}</p>
                <p className="mt-2 text-sm text-muted-foreground">{data.sources.length ? "Try a different word or clear the filter." : "Add your first source to start drafting study cards."}</p>
                <button onClick={() => (data.sources.length ? (setQuery(""), setKind("all")) : setCreating(true))} data-testid="button-empty-action"
                  className="mt-5 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm">{data.sources.length ? "Clear filters" : "New source"}</button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((s, i) => {
                  const its = data.items.filter((it) => it.sourceId === s.id);
                  const pend = its.filter((it) => it.status === "pending").length;
                  const appr = its.filter((it) => it.status === "approved").length;
                  return (
                    <button key={s.id} onClick={() => setSelectedId(s.id)} data-testid={`card-source-${s.id}`} style={{ animationDelay: `${i * 50}ms` }}
                      className="rise text-left group relative rounded-lg border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_hsl(232_40%_16%/0.5)]">
                      <span className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r bg-accent scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                      <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                        {s.isExample ? <span className="text-accent">Example note</span> : <span>Your note</span>}
                        <span className="ml-auto normal-case tracking-normal">{formatDistanceToNow(new Date(s.createdAt), { addSuffix: true })}</span>
                      </div>
                      <h3 className="font-display text-xl mt-2 leading-snug">{s.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{s.content}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {s.concepts.slice(0, 4).map((c) => <span key={c} className="rounded-full bg-secondary px-2 py-0.5 text-[11px]">{c}</span>)}
                        {s.concepts.length > 4 && <span className="text-[11px] text-muted-foreground px-1">+{s.concepts.length - 4}</span>}
                      </div>
                      <div className="mt-4 pt-3 border-t flex gap-4 text-xs font-mono">
                        <span className={pend ? "text-accent" : "text-muted-foreground"}>{pend} pending</span>
                        <span className="text-[hsl(var(--verdigris))]">{appr} verified</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )
      )}
      <NewSourceDialog open={creating} onOpenChange={setCreating} onCreated={(id) => setSelectedId(id)} />
    </div>
  );
}

function SourceDetail({ source, onBack }: { source: Source; onBack: () => void }) {
  const { data } = useWorkspace();
  const generate = useGenerateItems();
  const del = useDeleteSource();
  const invalidate = useInvalidateWorkspace();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);
  const [lastCount, setLastCount] = useState<number | null>(null);

  useEffect(() => {
    if (!generate.isPending) return;
    setElapsed(0);
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [generate.isPending]);

  const items = (data?.items ?? []).filter((i) => i.sourceId === source.id);
  const runGenerate = () => {
    setGenError(null); setLastCount(null);
    generate.mutate({ id: source.id }, {
      onSuccess: (res) => { invalidate(); setLastCount(res.length); toast({ title: `${res.length} drafts ready for review` }); },
      onError: (e) => setGenError(errorMessage(e, "Generation failed. Your notes are unchanged.")),
    });
  };
  const stage = elapsed < 6 ? "Reading your notes" : elapsed < 15 ? "Finding the passages that carry each concept" : elapsed < 25 ? "Drafting cards and pinning their quotes" : "Still working. Long notes take longer.";

  return (
    <div className="rise">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 group" data-testid="button-back">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> All sources
      </button>
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <article className="rounded-lg border bg-card p-6 md:p-8">
          {source.isExample && <p className="mb-3 inline-block rounded border border-accent/40 px-2 py-0.5 text-[11px] font-mono uppercase tracking-widest text-accent">Example note</p>}
          <h2 className="font-display text-3xl leading-tight" data-testid="text-source-title">{source.title}</h2>
          <p className="text-xs text-muted-foreground mt-2">Added {formatDistanceToNow(new Date(source.createdAt), { addSuffix: true })} · {source.content.split(/\s+/).length} words</p>
          <div className="mt-6 whitespace-pre-wrap leading-8 text-[0.97rem] rule-lines max-h-[60vh] overflow-auto pr-2" data-testid="text-source-content">{source.content}</div>
        </article>
        <aside className="space-y-4">
          <div className="rounded-lg border bg-card p-5">
            <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Concepts</p>
            <div className="flex flex-wrap gap-1.5">
              {source.concepts.length ? source.concepts.map((c) => <span key={c} className="rounded-full bg-secondary px-2.5 py-1 text-xs">{c}</span>) : <span className="text-sm text-muted-foreground">Concepts appear after generating.</span>}
            </div>
            <div className="mt-4 pt-4 border-t text-sm grid grid-cols-3 text-center">
              {(["pending", "approved", "rejected"] as const).map((st) => (
                <div key={st}><p className="font-mono text-lg">{items.filter((i) => i.status === st).length}</p><p className="text-[11px] text-muted-foreground capitalize">{st}</p></div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border bg-primary text-primary-foreground p-5 relative overflow-hidden">
            <p className="font-display text-xl">Draft study cards</p>
            <p className="text-sm opacity-75 mt-1">Flashcards and quiz questions, each pinned to an exact quote. They go to review, not to your deck.</p>
            {generate.isPending ? (
              <div className="mt-4" data-testid="status-generating">
                <div className="h-1 rounded-full bg-primary-foreground/15 overflow-hidden relative">
                  <div className="absolute inset-y-0 w-1/3 bg-accent scan" />
                </div>
                <p className="mt-3 text-sm">{stage}</p>
                <p className="text-xs opacity-60 font-mono mt-1">{elapsed}s · usually under 30s</p>
              </div>
            ) : (
              <button onClick={runGenerate} data-testid="button-generate"
                className="mt-4 w-full inline-flex justify-center items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2.5 text-sm font-medium active:scale-[0.97] transition-transform">
                <Sparkles className="h-4 w-4" /> {items.length ? "Generate more drafts" : "Generate drafts"}
              </button>
            )}
            {genError && (
              <div className="mt-3 rounded bg-destructive/20 border border-destructive/40 p-3 text-sm" data-testid="status-generate-error">
                {genError}
                <button onClick={runGenerate} className="block mt-2 underline underline-offset-2 text-xs" data-testid="button-generate-retry">Try again</button>
              </div>
            )}
            {lastCount !== null && !generate.isPending && (
              <Link href="/" className="mt-3 block text-sm underline underline-offset-4" data-testid="link-review-new">Review {lastCount} new drafts</Link>
            )}
          </div>

          <button onClick={() => setConfirm(true)} data-testid="button-delete-source"
            className="w-full inline-flex justify-center items-center gap-2 rounded-md border border-destructive/30 text-destructive px-4 py-2 text-sm hover:bg-destructive/5 transition-colors">
            <Trash2 className="h-4 w-4" /> Delete source
          </button>
        </aside>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Delete "{source.title}"?</AlertDialogTitle>
            <AlertDialogDescription>This removes the note and all {items.length} study items drawn from it, including approved cards. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Keep it</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-delete" disabled={del.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                del.mutate({ id: source.id }, {
                  onSuccess: () => { invalidate(); setConfirm(false); toast({ title: "Source deleted" }); onBack(); },
                  onError: (err) => toast({ title: "Could not delete", description: errorMessage(err), variant: "destructive" }),
                });
              }}>{del.isPending ? "Deleting..." : "Delete"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function NewSourceDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (o: boolean) => void; onCreated: (id: string) => void }) {
  const create = useCreateSource();
  const invalidate = useInvalidateWorkspace();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const readFile = async (file: File) => {
    if (!/\.(txt|md|markdown)$/i.test(file.name)) { setErr("Only .txt and .md files can be read."); return; }
    const text = await file.text();
    setContent(text.slice(0, 50000));
    if (!title.trim()) setTitle(file.name.replace(/\.(txt|md|markdown)$/i, "").slice(0, 120));
    setErr(text.length > 50000 ? "File trimmed to 50,000 characters." : null);
  };

  const submit = () => {
    if (!title.trim()) return setErr("Give the source a title.");
    if (content.trim().length < 40) return setErr("Notes need at least 40 characters to draft from.");
    setErr(null);
    create.mutate({ data: { title: title.trim(), content: content.trim() } }, {
      onSuccess: (s) => { invalidate(); toast({ title: "Source added" }); setTitle(""); setContent(""); onOpenChange(false); onCreated(s.id); },
      onError: (e) => setErr(errorMessage(e, "Could not save the source.")),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">New source</DialogTitle>
          <DialogDescription>Paste your notes, or drop in a .txt or .md file. Text only, read in your browser.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Title, e.g. Krebs cycle lecture 4" data-testid="input-title" />
          <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) readFile(f); }}
            className={cn("rounded-md transition-shadow", dragging && "ring-2 ring-accent")}>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={50000} placeholder="Paste notes here..." className="min-h-[240px] font-mono text-sm leading-6" data-testid="input-content" />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 hover:text-foreground" data-testid="button-import-file">
              <FileUp className="h-4 w-4" /> Import .txt or .md
            </button>
            <input ref={fileRef} type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="hidden" data-testid="input-file"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) readFile(f); e.target.value = ""; }} />
            <span className="font-mono">{content.length.toLocaleString()} / 50,000</span>
          </div>
          {err && <p className="text-sm text-destructive" data-testid="text-form-error">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => onOpenChange(false)} className="rounded-md border px-4 py-2 text-sm hover:bg-secondary" data-testid="button-cancel-create">Cancel</button>
            <button onClick={submit} disabled={create.isPending} data-testid="button-save-source"
              className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium disabled:opacity-60 active:scale-[0.97] transition-transform">
              {create.isPending ? "Saving..." : "Save source"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
