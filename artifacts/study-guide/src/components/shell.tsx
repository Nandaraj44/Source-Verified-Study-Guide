import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BookOpenCheck, Library, ScanEye } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Review", sub: "Check drafts", icon: ScanEye, key: "pending" as const },
  { href: "/sources", label: "Sources", sub: "Your notes", icon: Library, key: "sources" as const },
  { href: "/study", label: "Study", sub: "Approved only", icon: BookOpenCheck, key: "approved" as const },
];

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data } = useWorkspace();
  const isActive = (href: string) => (href === "/" ? location === "/" : location.startsWith(href));

  return (
    <div className="min-h-[100dvh] md:grid md:grid-cols-[248px_1fr]">
      <aside className="hidden md:flex flex-col sticky top-0 h-[100dvh] bg-sidebar text-sidebar-foreground px-5 py-7">
        <Link href="/" className="block mb-10 group" data-testid="link-home">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl text-[hsl(45_40%_97%)]">Margin</span>
            <span className="h-2 w-2 rounded-full bg-sidebar-primary transition-transform group-hover:scale-150" />
          </div>
          <p className="mt-1 text-xs text-sidebar-foreground/60 leading-relaxed">AI drafts. You decide what is true.</p>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => {
            const active = isActive(n.href);
            const count = data?.summary[n.key];
            return (
              <Link key={n.href} href={n.href} data-testid={`link-nav-${n.label.toLowerCase()}`}
                className={cn("relative flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors",
                  active ? "bg-sidebar-accent text-[hsl(45_40%_97%)]" : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50")}>
                <span className={cn("absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-sidebar-primary transition-all origin-center", active ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0")} />
                <n.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{n.label}</span>
                  <span className="block text-[11px] opacity-60">{n.sub}</span>
                </span>
                {typeof count === "number" && (
                  <span className={cn("font-mono text-[11px] tabular-nums rounded px-1.5 py-0.5",
                    n.key === "pending" && count > 0 ? "bg-sidebar-primary text-sidebar-primary-foreground" : "bg-sidebar-accent text-sidebar-foreground/80")}>{count}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-sidebar-border pt-5 text-[11px] leading-relaxed text-sidebar-foreground/55">
          <p className="font-mono uppercase tracking-widest text-sidebar-primary mb-2">The rule</p>
          Nothing reaches your study deck until you have read it beside its source and approved it yourself.
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-40 bg-sidebar text-sidebar-foreground px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl text-[hsl(45_40%_97%)]" data-testid="link-home-mobile">Margin</Link>
        <span className="text-[11px] text-sidebar-foreground/60">You decide what is true.</span>
      </header>

      <main className="pb-24 md:pb-0 min-w-0">{children}</main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t grid grid-cols-3">
        {NAV.map((n) => {
          const active = isActive(n.href);
          const count = data?.summary[n.key];
          return (
            <Link key={n.href} href={n.href} data-testid={`link-mobile-${n.label.toLowerCase()}`}
              className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] transition-colors", active ? "text-accent" : "text-muted-foreground")}>
              <n.icon className="h-5 w-5" />
              <span>{n.label}{typeof count === "number" ? ` ${count}` : ""}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children, aside }: { eyebrow: string; title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end gap-6 justify-between mb-8 rise">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">{eyebrow}</p>
        <h1 className="font-display text-4xl md:text-5xl leading-[1.05]">{title}</h1>
        {children && <div className="mt-3 text-muted-foreground leading-relaxed">{children}</div>}
      </div>
      {aside}
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="space-y-4" data-testid="status-loading">
      {[0, 1, 2].map((i) => (
        <div key={i} className="relative overflow-hidden rounded-lg border bg-card h-44">
          <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-muted to-transparent scan" style={{ animationDelay: `${i * 0.2}s` }} />
          <div className="p-5 space-y-3 relative">
            <div className="h-3 w-24 rounded bg-muted" />
            <div className="h-5 w-2/3 rounded bg-muted" />
            <div className="h-3 w-1/2 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 rise" data-testid="status-error">
      <p className="font-display text-xl">The workspace did not load.</p>
      <p className="text-sm text-muted-foreground mt-1">{message}</p>
      <button onClick={onRetry} data-testid="button-retry"
        className="mt-4 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium active:scale-[0.97] transition-transform">Try again</button>
    </div>
  );
}
