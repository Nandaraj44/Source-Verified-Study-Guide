import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Eye, Quote, Shuffle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { ErrorPanel, LoadingSkeleton, PageHeader } from "@/components/shell";
import { errorMessage, useWorkspace, type StudyItem } from "@/lib/workspace";
import { cn } from "@/lib/utils";

type Mode = "flashcard" | "quiz";

export default function StudyPage() {
  const { data, isLoading, error, refetch } = useWorkspace();
  const [mode, setMode] = useState<Mode>("flashcard");
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);

  const titles = useMemo(() => new Map((data?.sources ?? []).map((s) => [s.id, s.title])), [data]);
  const approved = useMemo(() => (data?.items ?? []).filter((i) => i.status === "approved"), [data]);
  const deck = useMemo(() => {
    const d = approved.filter((i) => i.kind === mode);
    if (!seed) return d;
    const a = [...d];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }, [approved, mode, seed]);
  const current = deck[Math.min(idx, deck.length - 1)];
  const go = (d: number) => setIdx((i) => (i + d + deck.length) % deck.length);

  return (
    <div className="px-4 md:px-10 py-8 md:py-12 max-w-4xl">
      <PageHeader eyebrow="Study" title="Only what you verified.">
        Every card here was approved by you against its source. Pending and rejected drafts never appear.
      </PageHeader>

      {isLoading ? <LoadingSkeleton /> : error ? <ErrorPanel message={errorMessage(error)} onRetry={() => refetch()} /> : data && (
        approved.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-card/60 px-6 py-16 text-center rise" data-testid="empty-study">
            <p className="font-display text-3xl">Your deck is empty, on purpose.</p>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">Margin will not quiz you on anything you have not checked. {data.summary.pending} drafts are waiting in review.</p>
            <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium" data-testid="link-go-review">
              Review drafts <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="inline-flex rounded-md border bg-card p-1">
                {(["flashcard", "quiz"] as Mode[]).map((m) => (
                  <button key={m} onClick={() => { setMode(m); setIdx(0); }} data-testid={`tab-mode-${m}`}
                    className={cn("rounded px-3 py-1.5 text-sm transition-colors", mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                    {m === "flashcard" ? "Flashcards" : "Quiz"} <span className="font-mono text-[11px] opacity-70">{approved.filter((i) => i.kind === m).length}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => { setSeed((s) => s + 1); setIdx(0); }} className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground" data-testid="button-shuffle">
                <Shuffle className="h-4 w-4" /> Shuffle
              </button>
            </div>

            {!current ? (
              <div className="rounded-lg border border-dashed bg-card/60 px-6 py-14 text-center" data-testid="empty-mode">
                <p className="font-display text-2xl">No approved {mode === "quiz" ? "quiz questions" : "flashcards"} yet.</p>
                <button onClick={() => setMode(mode === "quiz" ? "flashcard" : "quiz")} className="mt-4 text-sm underline underline-offset-4" data-testid="button-switch-mode">
                  Switch to {mode === "quiz" ? "flashcards" : "quiz"}
                </button>
              </div>
            ) : (
              <>
                {mode === "flashcard"
                  ? <Flashcard key={current.id + seed} item={current} source={titles.get(current.sourceId) ?? ""} />
                  : <QuizCard key={current.id + seed} item={current} source={titles.get(current.sourceId) ?? ""} />}
                <div className="mt-6 flex items-center justify-between">
                  <button onClick={() => go(-1)} disabled={deck.length < 2} className="inline-flex items-center gap-1.5 rounded-md border bg-card px-4 py-2 text-sm disabled:opacity-40 active:scale-[0.96] transition-transform" data-testid="button-prev">
                    <ArrowLeft className="h-4 w-4" /> Previous
                  </button>
                  <div className="flex gap-1" data-testid="text-position">
                    {deck.length <= 24 ? deck.map((d, i) => (
                      <span key={d.id} className={cn("h-1.5 rounded-full transition-all", i === idx ? "w-5 bg-accent" : "w-1.5 bg-border")} />
                    )) : <span className="font-mono text-xs">{idx + 1} / {deck.length}</span>}
                  </div>
                  <button onClick={() => go(1)} disabled={deck.length < 2} className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-40 active:scale-[0.96] transition-transform" data-testid="button-next">
                    Next <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </>
        )
      )}
    </div>
  );
}

function Evidence({ item, source }: { item: StudyItem; source: string }) {
  return (
    <div className="mt-5 rounded-md bg-[hsl(var(--highlight)/0.15)] border border-dashed border-accent/30 p-4 text-left">
      <p className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-accent mb-2"><Quote className="h-3 w-3" /> Evidence · {source}</p>
      <p className="font-display italic text-sm leading-6"><span className="quote-mark">{item.sourceQuote}</span></p>
    </div>
  );
}

function Flashcard({ item, source }: { item: StudyItem; source: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flip-scene rise">
      <button onClick={() => setFlipped((f) => !f)} data-testid="card-flashcard" aria-label="Flip card"
        className={cn("flip-card relative block w-full min-h-[340px] text-left", flipped && "is-flipped")}>
        <div className="flip-face absolute inset-0 rounded-xl border bg-card p-8 md:p-10 flex flex-col shadow-[0_24px_50px_-28px_hsl(232_40%_16%/0.5)]">
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{item.concept}</p>
          <p className="font-display text-2xl md:text-3xl leading-snug my-auto" data-testid="text-card-front">{item.question}</p>
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> Tap to reveal</p>
        </div>
        <div className="flip-face flip-back absolute inset-0 rounded-xl border bg-primary text-primary-foreground p-8 md:p-10 flex flex-col overflow-auto">
          <p className="text-[11px] font-mono uppercase tracking-widest opacity-60">Answer</p>
          <p className="text-lg md:text-xl leading-relaxed my-auto whitespace-pre-wrap" data-testid="text-card-back">{item.answer}</p>
          <p className="text-xs opacity-60">From {source}</p>
        </div>
      </button>
      {flipped && <Evidence item={item} source={source} />}
    </div>
  );
}

function QuizCard({ item, source }: { item: StudyItem; source: string }) {
  const [attempt, setAttempt] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [verdict, setVerdict] = useState<"got" | "missed" | null>(null);
  return (
    <div className="rounded-xl border bg-card p-6 md:p-8 rise shadow-[0_24px_50px_-28px_hsl(232_40%_16%/0.5)]">
      <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{item.concept}</p>
      <p className="font-display text-2xl leading-snug mt-3" data-testid="text-quiz-question">{item.question}</p>
      <Textarea value={attempt} onChange={(e) => setAttempt(e.target.value)} disabled={revealed} placeholder="Write your answer from memory..."
        className="mt-5 min-h-[110px] bg-background rule-lines leading-7" data-testid="input-quiz-answer" />
      {!revealed ? (
        <button onClick={() => setRevealed(true)} disabled={!attempt.trim()} data-testid="button-reveal"
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium disabled:opacity-40 active:scale-[0.97] transition-transform">
          <Eye className="h-4 w-4" /> Reveal model answer
        </button>
      ) : (
        <div className="rise mt-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-md border p-4"><p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">You wrote</p><p className="whitespace-pre-wrap text-sm leading-6">{attempt}</p></div>
            <div className="rounded-md bg-primary text-primary-foreground p-4"><p className="text-[11px] font-mono uppercase tracking-widest opacity-60 mb-2">Model answer</p><p className="whitespace-pre-wrap text-sm leading-6" data-testid="text-model-answer">{item.answer}</p></div>
          </div>
          <Evidence item={item} source={source} />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground mr-1">Self-check:</span>
            <button onClick={() => setVerdict("got")} data-testid="button-self-got"
              className={cn("rounded-md border px-3 py-1.5 text-sm transition-colors", verdict === "got" ? "bg-[hsl(var(--verdigris))] text-[hsl(45_40%_98%)] border-transparent" : "hover:bg-secondary")}>I had it</button>
            <button onClick={() => setVerdict("missed")} data-testid="button-self-missed"
              className={cn("rounded-md border px-3 py-1.5 text-sm transition-colors", verdict === "missed" ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-secondary")}>Not yet</button>
            <button onClick={() => { setAttempt(""); setRevealed(false); setVerdict(null); }} className="ml-auto text-sm underline underline-offset-4 text-muted-foreground" data-testid="button-retry-quiz">Try again</button>
          </div>
        </div>
      )}
    </div>
  );
}
