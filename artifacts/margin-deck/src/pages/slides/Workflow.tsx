export default function Workflow() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-primary text-cream font-body">
      <h2 className="absolute left-[6vw] top-[10vh] w-[60vw] font-display font-semibold text-[4.4vw] leading-[1.05] tracking-tight">One workflow. A clear approval boundary.</h2>
      <div className="absolute left-[6vw] right-[6vw] top-[46vh] grid grid-cols-4">
        <div className="pr-[2vw] border-t border-cream/30 pt-[3vh]">
          <p className="text-[2.1vw] leading-snug">Add notes: paste text or import a .txt or .md file</p>
        </div>
        <div className="pr-[2vw] border-t border-cream/30 pt-[3vh]">
          <p className="text-[2.1vw] leading-snug">Generate: identify key concepts and draft flashcards and quizzes</p>
        </div>
        <div className="pr-[2vw] border-t-[6px] border-accent pt-[3vh]">
          <p className="text-[2.1vw] leading-snug font-semibold">Review: compare each draft with its source sentence</p>
        </div>
        <div className="pl-[2vw] border-t border-cream/30 border-l-2 border-l-accent border-dashed pt-[3vh]">
          <p className="text-[2.1vw] leading-snug">Study: practice only items you have approved</p>
        </div>
      </div>
    </div>
  );
}
