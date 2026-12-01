function buildSequenceFrameXml(i) {
  let e = [];
  if (i.id != null) {
    e.push(`id="${i.id}"`);
  }
  if (i.x != null) {
    e.push(`x="${Math.trunc(i.x)}"`);
  }
  if (i.y != null) {
    e.push(`y="${Math.trunc(i.y)}"`);
  }
  if (i.randomX != null) {
    e.push(`randomX="${Math.trunc(i.randomX)}"`);
  }
  if (i.randomY != null) {
    e.push(`randomY="${Math.trunc(i.randomY)}"`);
  }
  let t = sortedEntries(i.offsets ?? {}).map(([, r]) => {
    let a = [];
    if (r.direction != null) {
      a.push(`direction="${r.direction}"`);
    }
    if (r.x != null) {
      a.push(`x="${Math.trunc(r.x)}"`);
    }
    if (r.y != null) {
      a.push(`y="${Math.trunc(r.y)}"`);
    }
    return `                     <offset ${a.join(" ")} />`;
  }).join(`
`);
  return t === ""
    ? `                  <frame ${e.join(" ")} />`
    : `                  <frame ${e.join(" ")}>
                     <offsets>
${t}
                     </offsets>
                  </frame>`;
}
__name(buildSequenceFrameXml, "buildSequenceFrameXml");
