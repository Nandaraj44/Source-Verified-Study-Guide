export default function Practice() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <h2 className="absolute left-[6vw] top-[10vh] w-[46vw] font-display font-semibold text-[4.4vw] leading-[1.05] tracking-tight">Practice only what you have checked</h2>
      <ul className="absolute left-[6vw] top-[40vh] w-[44vw] flex flex-col gap-[3vh] text-[2.1vw] leading-snug">
        <li className="border-l-[3px] border-accent pl-[1.6vw]">Flip approved flashcards to reveal answers and source evidence</li>
        <li className="border-l-[3px] border-rule pl-[1.6vw]">Type a quiz answer before revealing the reference answer</li>
        <li className="border-l-[3px] border-rule pl-[1.6vw]">Compare your answer and self-check your understanding</li>
        <li className="border-l-[3px] border-rule pl-[1.6vw] text-muted">Pending and rejected items stay out of practice</li>
      </ul>
      <div className="absolute right-[8vw] top-[18vh] w-[34vw] h-[56vh] bg-cream border border-rule rotate-[4deg] translate-x-[1vw]" />
      <div className="absolute right-[8vw] top-[18vh] w-[34vw] h-[56vh] bg-primary p-[2.8vw] flex flex-col gap-[2.4vh] shadow-[0_2vh_5vh_rgba(24,28,57,.25)]">
        <div className="flex justify-between items-center">
          <div className="h-[1.2vh] w-[7vw] bg-hl" />
          <div className="h-[3vh] w-[3vh] rounded-full bg-green" />
        </div>
        <div className="mt-[6vh] h-[3vh] w-[28vw] bg-cream/80" />
        <div className="h-[3vh] w-[24vw] bg-cream/80" />
        <div className="h-[3vh] w-[20vw] bg-cream/80" />
        <div className="mt-auto border-t border-cream/30 pt-[2vh]">
          <div className="h-[1.6vh] w-[16vw] bg-hl/60" />
        </div>
      </div>
    </div>
  );
}
