function buildEffectFrameXml(i, e) {
  let t = joinXmlAttributes([["repeats", i.repeats]]);
  let r = [];
  for (let a of i.fxs ?? []) r.push(buildEffectFramePartXml("fx", a, `${e}   `));
  for (let a of i.bodyparts ?? []) r.push(buildEffectFramePartXml("bodypart", a, `${e}   `));
  return r.length === 0
    ? t !== ""
      ? `${e}<frame ${t} />`
      : `${e}<frame />`
    : t !== ""
      ? `${e}<frame ${t}>
${r.join(`
`)}
${e}</frame>`
      : `${e}<frame>
${r.join(`
`)}
${e}</frame>`;
}
__name(buildEffectFrameXml, "buildEffectFrameXml");
