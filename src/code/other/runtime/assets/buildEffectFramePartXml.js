function buildEffectFramePartXml(tagName, part, indent) {
  let attributes = joinXmlAttributes([
    ["id", part.id],
    ["frame", part.frame],
    ["base", part.base],
    ["action", part.action],
    ["dx", part.dx],
    ["dy", part.dy],
    ["dz", part.dz],
    ["dd", part.dd],
  ]);
  let itemLines = (part.items ?? [])
    .map((s) => {
      let o = joinXmlAttributes([
        ["id", s.id],
        ["base", s.base],
      ]);
      return o !== "" ? `${indent}   <item ${o} />` : "";
    })
    .filter((s) => s !== "");
  return itemLines.length === 0
    ? attributes !== ""
      ? `${indent}<${tagName} ${attributes} />`
      : `${indent}<${tagName} />`
    : attributes !== ""
      ? `${indent}<${tagName} ${attributes}>
${itemLines.join(`
`)}
${indent}</${tagName}>`
      : `${indent}<${tagName}>
${itemLines.join(`
`)}
${indent}</${tagName}>`;
}
__name(buildEffectFramePartXml, "buildEffectFramePartXml");
