function buildLayerAttributes(i, e) {
  let t = [`id="${escapeXmlAttribute(i)}"`];
  if (e.alpha != null) {
    t.push(`alpha="${Math.trunc(e.alpha)}"`);
  }
  if (e.x != null) {
    t.push(`x="${Math.trunc(e.x)}"`);
  }
  if (e.y != null) {
    t.push(`y="${Math.trunc(e.y)}"`);
  }
  if (e.z != null) {
    t.push(`z="${Math.trunc(e.z)}"`);
  }
  if (e.ink != null && e.ink !== "") {
    t.push(`ink="${escapeXmlAttribute(e.ink)}"`);
  }
  if (e.tag != null && e.tag !== "") {
    t.push(`tag="${escapeXmlAttribute(e.tag)}"`);
  }
  if (e.ignoreMouse === true) {
    t.push('ignoreMouse="1"');
  }
  return ` ${t.join(" ")}`;
}
__name(buildLayerAttributes, "buildLayerAttributes");
