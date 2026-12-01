function buildAnimationLayerXml(i, e) {
  let t = [`id="${escapeXmlAttribute(i)}"`];
  if (e.loopCount != null) {
    t.push(`loopCount="${e.loopCount}"`);
  }
  if (e.frameRepeat != null) {
    t.push(`frameRepeat="${e.frameRepeat}"`);
  }
  if (e.random != null) {
    t.push(`random="${e.random}"`);
  }
  if (e.randomStart != null) {
    t.push(`randomStart="${e.randomStart}"`);
  }
  let r = sortedEntries(e.frameSequences ?? {}).map(([, a]) => buildFrameSequenceXml(a)).join(`
`);
  return `            <animationLayer ${t.join(" ")}>
${r}
            </animationLayer>`;
}
__name(buildAnimationLayerXml, "buildAnimationLayerXml");
