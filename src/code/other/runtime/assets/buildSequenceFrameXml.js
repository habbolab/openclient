function buildSequenceFrameXml(frame) {
  let attributes = [];
  if (frame.id != null) {
    attributes.push(`id="${frame.id}"`);
  }
  if (frame.x != null) {
    attributes.push(`x="${Math.trunc(frame.x)}"`);
  }
  if (frame.y != null) {
    attributes.push(`y="${Math.trunc(frame.y)}"`);
  }
  if (frame.randomX != null) {
    attributes.push(`randomX="${Math.trunc(frame.randomX)}"`);
  }
  if (frame.randomY != null) {
    attributes.push(`randomY="${Math.trunc(frame.randomY)}"`);
  }
  let offsetsXml = sortedEntries(frame.offsets ?? {}).map(([, offset]) => {
    let offsetAttributes = [];
    if (offset.direction != null) {
      offsetAttributes.push(`direction="${offset.direction}"`);
    }
    if (offset.x != null) {
      offsetAttributes.push(`x="${Math.trunc(offset.x)}"`);
    }
    if (offset.y != null) {
      offsetAttributes.push(`y="${Math.trunc(offset.y)}"`);
    }
    return `                     <offset ${offsetAttributes.join(" ")} />`;
  }).join(`
`);
  return offsetsXml === ""
    ? `                  <frame ${attributes.join(" ")} />`
    : `                  <frame ${attributes.join(" ")}>
                     <offsets>
${offsetsXml}
                     </offsets>
                  </frame>`;
}
__name(buildSequenceFrameXml, "buildSequenceFrameXml");
