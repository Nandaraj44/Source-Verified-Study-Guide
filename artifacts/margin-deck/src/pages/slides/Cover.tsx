export default function Cover() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <div className="absolute left-[6vw] top-0 bottom-0 w-[2px] bg-accent opacity-70" />
      <div className="absolute right-0 top-0 h-full w-[38vw] bg-primary" />
      <div className="absolute right-[6vw] top-[16vh] w-[34vw] h-[52vh] bg-cream p-[2.4vw] rotate-[-2deg] shadow-[0_2vh_5vh_rgba(10,12,30,.35)] ruled flex flex-col gap-[2.4vh]">
        <div className="h-[1.2vh] w-[8vw] bg-rule" />
        <div className="h-[2.6vh] w-[28vw] bg-hl/80" />
        <div className="h-[2.6vh] w-[24vw] bg-hl/80" />
        <div className="h-[2.6vh] w-[26vw] bg-rule/70" />
        <div className="h-[2.6vh] w-[18vw] bg-rule/70" />
        <div className="mt-auto self-start h-[7vh] w-[11vw] border-[3px] border-green rotate-[-8deg]" />
      </div>
      <div className="absolute left-[10vw] top-[18vh] w-[46vw]">
        <h1 className="font-display font-semibold text-[11vw] leading-[0.9] tracking-tight">Margin</h1>
        <p className="mt-[5vh] font-display italic text-[3.6vw] leading-[1.1]">AI drafts. You decide what is true.</p>
        <p className="mt-[4vh] text-[2.1vw] leading-relaxed text-muted max-w-[40vw]">A source-linked study guide for lecture transcripts and notes.</p>
      </div>
    </div>
  );
}
