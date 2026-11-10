import { useState } from "react";
import { Check, PencilLine, Quote, RotateCcw, X } from "lucide-react";
import { useUpdateItem } from "@workspace/api-client-react";
import type { ItemUpdate } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { errorMessage, useInvalidateWorkspace, type StudyItem } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<StudyItem["status"], string> = {
  pending: "text-accent border-accent/40 bg-accent/5",
  approved: "text-[hsl(var(--verdigris))] border-[hsl(var(--verdigris)/0.4)] bg-[hsl(var(--verdigris)/0.06)]",
  rejected: "text-muted-foreground border-border bg-muted",
};

export function ItemCard({ item, sourceTitle, index = 0 }: { item: StudyItem; sourceTitle: string; index?: number }) {
  const update = useUpdateItem();
  const invalidate = useInvalidateWorkspace();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState(item.question);
  const [a, setA] = useState(item.answer);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const send = (data: ItemUpdate, action: string, done: string) => {
    setPendingAction(action);
    update.mutate({ id: item.id, data }, {
      onSuccess: () => {
        invalidate();
        toast({ title: done });
        if (action === "save") setEditing(false);
      },
      onError: (e) => toast({ title: "Could not update", description: errorMessage(e), variant: "destructive" }),
      onSettled: () => setPendingAction(null),
    });
  };

  const saveEdit = () => {
    const question = q.trim(), answer = a.trim();
    if (!question || !answer) {
      toast({ title: "Both sides need text", variant: "destructive" });
      return;
    }
    send({ question, answer, status: "pending" }, "save",
      item.status === "approved" ? "Edited. Back in review for reapproval." : "Draft saved");
  };

  const busy = update.isPending;
  const kindLabel = item.kind === "flashcard" ? "Flashcard" : "Quiz";

  return (
    <article data-testid={`card-item-${item.id}`} style={{ animationDelay: `${index * 60}ms` }}
      className={cn("rise group relative rounded-lg border bg-card shadow-[0_1px_0_hsl(var(--foreground)/0.04),0_12px_30px_-18px_hsl(232_40%_16%/0.35)] overflow-hidden transition-opacity",
        item.status === "rejected" && "opacity-60")}>
      <div className="grid lg:grid-cols-[1fr_minmax(260px,0.8fr)]">
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2 mb-4 text-[11px]">
            <span className="font-mono uppercase tracking-widest text-primary/80">{kindLabel}</span>
            <span className="text-border">/</span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-medium" data-testid={`text-concept-${item.id}`}>{item.concept}</span>
            <span className={cn("ml-auto rounded-full border px-2.5 py-0.5 font-mono uppercase tracking-wider", STATUS_STYLE[item.status])} data-testid={`status-item-${item.id}`}>{item.status}</span>
          </div>

          {editing ? (
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">{item.kind === "quiz" ? "Question" : "Front"}</span>
                <Textarea value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000} className="mt-1 bg-background font-display text-lg min-h-[80px]" data-testid={`input-question-${item.id}`} />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">{item.kind === "quiz" ? "Model answer" : "Back"}</span>
                <Textarea value={a} onChange={(e) => setA(e.target.value)} maxLength={4000} className="mt-1 bg-background min-h-[100px]" data-testid={`input-answer-${item.id}`} />
              </label>
              {item.status === "approved" && (
                <p className="text-xs text-accent">Saving will return this item to review. You will need to approve it again before it can be studied.</p>
              )}
            </div>
          ) : (
            <>
              <h3 className="font-display text-xl md:text-[1.4rem] leading-snug" data-testid={`text-question-${item.id}`}>{item.question}</h3>
              <div className="mt-4 border-l-2 border-primary/15 pl-4">
                <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1">{item.kind === "quiz" ? "Model answer" : "Answer"}</p>
                <p className="leading-relaxed text-foreground/90 whitespace-pre-wrap" data-testid={`text-answer-${item.id}`}>{item.answer}</p>
              </div>
            </>
          )}
        </div>

        <aside className="relative border-t lg:border-t-0 lg:border-l border-dashed border-accent/30 bg-[hsl(var(--highlight)/0.12)] p-5 md:p-6 rule-lines">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-accent mb-3">
            <Quote className="h-3.5 w-3.5" /> Source evidence
          </div>
          <blockquote className="font-display italic text-[1.02rem] leading-7" data-testid={`text-quote-${item.id}`}>
            <span className="quote-mark">{item.sourceQuote}</span>
          </blockquote>
          <p className="mt-4 text-xs text-muted-foreground" data-testid={`text-source-${item.id}`}>from <span className="font-medium text-foreground/80">{sourceTitle}</span></p>
        </aside>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t bg-background/40 px-5 py-3">
        {editing ? (
          <>
            <ActionBtn onClick={saveEdit} disabled={busy} loading={pendingAction === "save"} tone="primary" testId={`button-save-${item.id}`}>
              <Check className="h-4 w-4" /> Save draft
            </ActionBtn>
            <ActionBtn onClick={() => { setEditing(false); setQ(item.question); setA(item.answer); }} disabled={busy} testId={`button-cancel-${item.id}`}>Cancel</ActionBtn>
          </>
        ) : (
          <>
            <ActionBtn onClick={() => { setQ(item.question); setA(item.answer); setEditing(true); }} disabled={busy} testId={`button-edit-${item.id}`}>
              <PencilLine className="h-4 w-4" /> Edit
            </ActionBtn>
            <div className="ml-auto flex gap-2">
              {item.status === "rejected" ? (
                <ActionBtn onClick={() => send({ status: "pending" }, "restore", "Returned to review")} disabled={busy} loading={pendingAction === "restore"} testId={`button-restore-${item.id}`}>
                  <RotateCcw className="h-4 w-4" /> Restore
                </ActionBtn>
              ) : (
                <ActionBtn onClick={() => send({ status: "rejected" }, "reject", "Rejected. It will not be studied.")} disabled={busy} loading={pendingAction === "reject"} tone="danger" testId={`button-reject-${item.id}`}>
                  <X className="h-4 w-4" /> Reject
                </ActionBtn>
              )}
              {item.status !== "approved" && (
                <ActionBtn onClick={() => send({ status: "approved" }, "approve", "Approved for study")} disabled={busy} loading={pendingAction === "approve"} tone="approve" testId={`button-approve-${item.id}`}>
                  <Check className="h-4 w-4" /> Approve
                </ActionBtn>
              )}
            </div>
          </>
        )}
      </footer>
      {item.status === "approved" && (
        <div className="stamp pointer-events-none absolute right-4 top-14 lg:right-auto lg:left-[55%] lg:top-4 rounded border-2 border-[hsl(var(--verdigris)/0.55)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(var(--verdigris)/0.8)]">Verified</div>
      )}
    </article>
  );
}

function ActionBtn({ children, onClick, disabled, loading, tone = "ghost", testId }: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean; loading?: boolean; tone?: "ghost" | "primary" | "danger" | "approve"; testId: string;
}) {
  const tones = {
    ghost: "border border-border bg-card hover:bg-secondary",
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    danger: "border border-border bg-card text-destructive hover:bg-destructive/5 hover:border-destructive/30",
    approve: "bg-[hsl(var(--verdigris))] text-[hsl(45_40%_98%)] hover:brightness-110",
  };
  return (
    <button type="button" onClick={onClick} disabled={disabled} data-testid={testId}
      className={cn("inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all active:scale-[0.96] disabled:opacity-50 disabled:pointer-events-none", tones[tone], loading && "animate-pulse")}>
      {children}
    </button>
  );
}
