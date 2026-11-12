export default function Control() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body paper-dots">
      <div className="absolute left-0 top-0 bottom-0 w-[40vw] bg-green text-cream px-[6vw] py-[10vh] flex flex-col justify-between">
        <h2 className="font-display font-semibold text-[4.2vw] leading-[1.05] tracking-tight">The user—not the model—controls verification</h2>
        <p className="font-display italic text-[2.1vw] leading-snug border-t border-cream/40 pt-[2.4vh]">A source quote establishes provenance, not factual truth</p>
      </div>
      <div className="absolute left-[46vw] right-[6vw] top-[12vh] bottom-[12vh] flex flex-col justify-between">
        <p className="text-[2.2vw] leading-snug border-l-[6px] border-green pl-[1.6vw] pb-[1vh]">Approve an item to add it to the study set</p>
        <p className="text-[2.2vw] leading-snug border-l-[6px] border-primary pl-[1.6vw] pb-[1vh]">Edit a draft before deciding whether to approve it</p>
        <p className="text-[2.2vw] leading-snug border-l-[6px] border-accent pl-[1.6vw] pb-[1vh]">Reject unsupported or unhelpful items</p>
        <p className="text-[2.2vw] leading-snug border-l-[6px] border-rule pl-[1.6vw] pb-[1vh]">Editing an approved item returns it to review</p>
      </div>
    </div>
  );
}
