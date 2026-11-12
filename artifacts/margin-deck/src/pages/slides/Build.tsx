export default function Build() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <h2 className="absolute left-[6vw] top-[10vh] w-[30vw] font-display font-semibold text-[4.4vw] leading-[1.05] tracking-tight">Built as a working study companion</h2>
      <div className="absolute left-[40vw] right-[6vw] top-[10vh] bottom-[10vh] flex flex-col justify-between">
        <p className="text-[2.1vw] leading-snug border-b border-rule pb-[2.4vh]">React interface with a notes library, review queue, and study mode</p>
        <p className="text-[2.1vw] leading-snug border-b border-rule pb-[2.4vh]">OpenAI generates source-grounded drafts through Replit AI Integrations</p>
        <p className="text-[2.1vw] leading-snug border-b-[3px] border-accent pb-[2.4vh] font-semibold">The server checks that each accepted draft quote appears in the notes</p>
        <p className="text-[2.1vw] leading-snug border-b border-rule pb-[2.4vh]">PostgreSQL persists separate browser-based workspaces</p>
        <p className="text-[2.1vw] leading-snug text-muted">No login or cross-device recovery is included in this version</p>
      </div>
    </div>
  );
}
