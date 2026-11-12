export default function Pattern() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-primary text-cream font-body">
      <div className="absolute left-0 top-0 bottom-0 w-[1vw] bg-accent" />
      <h2 className="absolute left-[6vw] top-[10vh] w-[70vw] font-display font-semibold text-[5.4vw] leading-[1.02] tracking-tight">A reusable human-in-the-loop pattern</h2>
      <div className="absolute left-[6vw] right-[6vw] top-[46vh] flex items-start gap-[1.6vw] text-[2.1vw] leading-snug">
        <p className="flex-1 border-t border-cream/40 pt-[2vh]">Generate a first draft</p>
        <div className="mt-[2vh] h-[2px] w-[2vw] bg-accent" />
        <p className="flex-1 border-t border-cream/40 pt-[2vh]">Show the evidence beside the output</p>
        <div className="mt-[2vh] h-[2px] w-[2vw] bg-accent" />
        <p className="flex-1 border-t-[3px] border-accent pt-[2vh] font-semibold">Let a person edit, approve, or reject</p>
        <div className="mt-[2vh] h-[2px] w-[2vw] bg-accent" />
        <p className="flex-1 border-t border-cream/40 pt-[2vh]">Use only approved material downstream</p>
      </div>
      <p className="absolute left-[6vw] bottom-[10vh] w-[70vw] font-display italic text-[2.6vw] leading-snug text-hl">Apply the pattern to research, content, support, and lead qualification</p>
    </div>
  );
}
