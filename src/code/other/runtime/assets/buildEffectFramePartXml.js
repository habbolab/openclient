function buildEffectFramePartXml(i, e, t) {
  let r = joinXmlAttributes([
    ["id", e.id],
    ["frame", e.frame],
    ["base", e.base],
    ["action", e.action],
    ["dx", e.dx],
    ["dy", e.dy],
    ["dz", e.dz],
    ["dd", e.dd],
  ]);
  let a = (e.items ?? [])
    .map((s) => {
      let o = joinXmlAttributes([
        ["id", s.id],
        ["base", s.base],
      ]);
      return o !== "" ? `${t}   <item ${o} />` : "";
    })
    .filter((s) => s !== "");
  return a.length === 0
    ? r !== ""
      ? `${t}<${i} ${r} />`
      : `${t}<${i} />`
    : r !== ""
      ? `${t}<${i} ${r}>
${a.join(`
`)}
${t}</${i}>`
      : `${t}<${i}>
${a.join(`
`)}
${t}</${i}>`;
}
__name(buildEffectFramePartXml, "buildEffectFramePartXml");
