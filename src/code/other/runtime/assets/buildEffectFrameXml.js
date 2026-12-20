function buildEffectFrameXml(frame, indent) {
  let attributes = joinXmlAttributes([["repeats", frame.repeats]]);
  let lines = [];
  if (frame.directionOffset != null) {
    lines.push(`${indent}   <direction offset="${Math.trunc(frame.directionOffset)}" />`);
  }
  for (let effect of frame.fxs ?? []) lines.push(buildEffectFramePartXml("fx", effect, `${indent}   `));
  for (let bodypart of frame.bodyparts ?? []) lines.push(buildEffectFramePartXml("bodypart", bodypart, `${indent}   `));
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
