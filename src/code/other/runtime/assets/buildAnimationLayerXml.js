function buildAnimationLayerXml(id, layer) {
  let attributes = [`id="${escapeXmlAttribute(id)}"`];
  if (layer.loopCount != null) {
    attributes.push(`loopCount="${layer.loopCount}"`);
  }
  if (layer.frameRepeat != null) {
    attributes.push(`frameRepeat="${layer.frameRepeat}"`);
  }
  if (layer.random != null) {
    attributes.push(`random="${layer.random}"`);
  }
  if (layer.randomStart != null) {
    attributes.push(`randomStart="${layer.randomStart}"`);
  }
  let frameSequences = sortedEntries(layer.frameSequences ?? {}).map(([, frameSequence]) =>
    buildFrameSequenceXml(frameSequence),
  ).join(`
`);
  return `            <animationLayer ${attributes.join(" ")}>
${frameSequences}
            </animationLayer>`;
}
__name(buildAnimationLayerXml, "buildAnimationLayerXml");
