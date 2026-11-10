import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { ErrorPanel, LoadingSkeleton, PageHeader } from "@/components/shell";
import { ItemCard } from "@/components/item-card";
import { errorMessage, useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";

type Filter = "pending" | "approved" | "rejected";

export default function ReviewPage() {
  const { data, isLoading, error, refetch } = useWorkspace();
  const [filter, setFilter] = useState<Filter>("pending");
  const [sourceId, setSourceId] = useState<string>("all");

  const titles = useMemo(() => new Map((data?.sources ?? []).map((s) => [s.id, s.title])), [data]);
  const items = useMemo(() => (data?.items ?? [])
    .filter((i) => i.status === filter && (sourceId === "all" || i.sourceId === sourceId))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [data, filter, sourceId]);
  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, rejected: 0 };
    (data?.items ?? []).forEach((i) => { if (sourceId === "all" || i.sourceId === sourceId) c[i.status]++; });
    return c;
  }, [data, sourceId]);

  const total = data ? data.summary.pending + data.summary.approved : 0;
  const pct = total ? Math.round((data!.summary.approved / total) * 100) : 0;

  return (
    <div className="px-4 md:px-10 py-8 md:py-12 max-w-6xl">
      <PageHeader eyebrow="Review queue" title={<>Read it beside the source.<br /><em className="text-accent">Then</em> decide.</>}
        aside={data && (
          <div className="rounded-lg border bg-card p-4 min-w-[220px]" data-testid="status-progress">
            <div className="flex justify-between text-xs text-muted-foreground"><span>Verified for study</span><span className="font-mono">{data.summary.approved}/{total}</span></div>
            <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-[hsl(var(--verdigris))] origin-left transition-transform duration-700" style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground"><span className="font-mono text-foreground">{data.summary.concepts}</span> concepts across <span className="font-mono text-foreground">{data.summary.sources}</span> sources</p>
          </div>
        )}>
        Each draft was written by AI from your notes. The highlighted quote is the exact passage it relied on. Approve only what the evidence supports.
      </PageHeader>

      {isLoading ? <LoadingSkeleton /> : error ? <ErrorPanel message={errorMessage(error)} onRetry={() => refetch()} /> : data && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-6 sticky top-[52px] md:top-0 z-30 py-3 bg-background/85 backdrop-blur">
            <div className="inline-flex rounded-md border bg-card p-1" role="tablist">
              {(["pending", "approved", "rejected"] as Filter[]).map((f) => (
                <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} data-testid={`tab-${f}`}
                  className={cn("relative rounded px-3 py-1.5 text-sm capitalize transition-colors", filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {f} <span className="font-mono text-[11px] opacity-70 ml-1">{counts[f]}</span>
                </button>
              ))}
            </div>
            <select value={sourceId} onChange={(e) => setSourceId(e.target.value)} data-testid="select-source"
              className="rounded-md border bg-card px-3 py-2 text-sm sm:ml-auto max-w-full">
              <option value="all">All sources</option>
              {data.sources.map((s) => <option key={s.id} value={s.id}>{s.title}{s.isExample ? " (example)" : ""}</option>)}
            </select>
          </div>

          {items.length === 0 ? (
            <EmptyQueue filter={filter} hasSources={data.sources.length > 0} />
          ) : (
            <div className="space-y-5">
              {items.map((item, i) => <ItemCard key={item.id} item={item} index={i} sourceTitle={titles.get(item.sourceId) ?? "Deleted source"} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EmptyQueue({ filter, hasSources }: { filter: Filter; hasSources: boolean }) {
  const copy = {
    pending: { t: "The margin is clear.", b: "No drafts are waiting. Generate new cards from a source, or go study what you have verified.", href: "/study", cta: "Go study" },
    approved: { t: "Nothing verified yet.", b: "Approve a draft from the pending tab once its answer matches the quoted evidence.", href: "/", cta: "" },
    rejected: { t: "No rejections.", b: "Drafts you reject land here, out of your study deck. You can restore them anytime.", href: "/", cta: "" },
  }[filter];
  return (
    <div className="rounded-lg border border-dashed bg-card/60 px-6 py-16 text-center rise" data-testid={`empty-${filter}`}>
      <div className="mx-auto mb-5 h-14 w-10 border-l-2 border-accent/60 relative">
        <span className="absolute -left-[5px] top-3 h-2 w-2 rounded-full bg-accent" />
      </div>
      <p className="font-display text-2xl">{copy.t}</p>
      <p className="mt-2 text-muted-foreground max-w-md mx-auto text-sm">{copy.b}</p>
      <div className="mt-6 flex gap-3 justify-center">
        <Link href="/sources" className="inline-flex items-center gap-1.5 rounded-md border bg-card px-4 py-2 text-sm hover:bg-secondary" data-testid="link-empty-sources">
          {hasSources ? "Open sources" : "Add a source"}
        </Link>
        {copy.cta && (
          <Link href={copy.href} className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm" data-testid="link-empty-study">
            {copy.cta} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
