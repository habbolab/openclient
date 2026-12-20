function buildEffectFrameXml(frame, indent) {
  let attributes = joinXmlAttributes([["repeats", frame.repeats]]);
  let lines = [];
  if (frame.directionOffset != null) {
    lines.push(`${indent}   <direction offset="${Math.trunc(frame.directionOffset)}" />`);
  }
  for (let a of frame.fxs ?? []) lines.push(buildEffectFramePartXml("fx", a, `${indent}   `));
  for (let a of frame.bodyparts ?? []) lines.push(buildEffectFramePartXml("bodypart", a, `${indent}   `));
  return lines.length === 0
    ? attributes !== ""
      ? `${indent}<frame ${attributes} />`
      : `${indent}<frame />`
    : attributes !== ""
      ? `${indent}<frame ${attributes}>
${lines.join(`
`)}
${indent}</frame>`
      : `${indent}<frame>
${lines.join(`
`)}
${indent}</frame>`;
}
__name(buildEffectFrameXml, "buildEffectFrameXml");
