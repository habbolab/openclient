function buildFrameSequenceXml(i) {
  let e = [];
  if (i.loopCount != null) {
    e.push(`loopCount="${i.loopCount}"`);
  }
  if (i.random != null) {
    e.push(`random="${i.random}"`);
  }
  let t = sortedEntries(i.frames ?? {}).map(([, r]) => buildSequenceFrameXml(r)).join(`
`);
  return e.length > 0
    ? `               <frameSequence ${e.join(" ")}>
${t}
               </frameSequence>`
    : `               <frameSequence>
${t}
               </frameSequence>`;
}
__name(buildFrameSequenceXml, "buildFrameSequenceXml");
