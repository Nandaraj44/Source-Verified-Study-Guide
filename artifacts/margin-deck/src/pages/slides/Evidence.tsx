export default function Evidence() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <h2 className="absolute left-[6vw] top-[10vh] w-[40vw] font-display font-semibold text-[4.4vw] leading-[1.05] tracking-tight">Read it beside the source. Then decide.</h2>
      <p className="absolute left-[6vw] top-[42vh] w-[34vw] text-[2.2vw] leading-snug text-muted">Every draft includes its original source quote</p>
      <div className="absolute right-[6vw] top-[10vh] bottom-[10vh] w-[46vw] flex flex-col gap-[3vh]">
        <div className="bg-cream p-[2.4vw] shadow-[0_1vh_3vh_rgba(24,28,57,.08)] border border-rule">
          <p className="font-display text-[2.6vw] leading-tight">Question: What is neuroplasticity?</p>
          <p className="mt-[3vh] text-[2.1vw] leading-snug">Draft answer: The brain’s ability to reorganize itself by forming new neural connections throughout life.</p>
        </div>
        <div className="bg-primary text-cream p-[2.4vw] flex-1">
          <p className="font-display italic text-[2.2vw] leading-snug">Source: “Neuroplasticity is the brain's ability to reorganize itself by forming new neural connections throughout life.”</p>
        </div>
      </div>
    </div>
  );
}
