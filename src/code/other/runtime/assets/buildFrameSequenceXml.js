function buildFrameSequenceXml(sequence) {
  let attributes = [];
  if (sequence.loopCount != null) {
    attributes.push(`loopCount="${sequence.loopCount}"`);
  }
  if (sequence.random != null) {
    attributes.push(`random="${sequence.random}"`);
  }
  let framesXml = sortedEntries(sequence.frames ?? {}).map(([, frame]) => buildSequenceFrameXml(frame)).join(`
`);
  return attributes.length > 0
    ? `               <frameSequence ${attributes.join(" ")}>
${framesXml}
               </frameSequence>`
    : `               <frameSequence>
${framesXml}
               </frameSequence>`;
}
__name(buildFrameSequenceXml, "buildFrameSequenceXml");
