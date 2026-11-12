export default function Problem() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <div className="absolute left-[6vw] top-[10vh] w-[52vw]">
        <h2 className="font-display font-semibold text-[4.6vw] leading-[1.05] tracking-tight">From notes to study material—without writing every item by hand</h2>
      </div>
      <div className="absolute left-[6vw] right-[6vw] bottom-[12vh] grid grid-cols-3 gap-[2.4vw]">
        <div className="border-t-[3px] border-primary pt-[3vh]">
          <p className="text-[2.2vw] leading-snug">Lecture transcripts and notes contain concepts worth practicing</p>
        </div>
        <div className="border-t-[3px] border-primary pt-[3vh]">
          <p className="text-[2.2vw] leading-snug">Turning those concepts into flashcards and questions takes manual work</p>
        </div>
        <div className="border-t-[6px] border-accent pt-[3vh]">
          <p className="text-[2.2vw] leading-snug font-semibold">AI can draft the material, but students still need to check it</p>
        </div>
      </div>
    </div>
  );
}
