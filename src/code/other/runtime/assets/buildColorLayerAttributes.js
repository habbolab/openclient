function buildColorLayerAttributes(i, e) {
  let t = [`id="${escapeXmlAttribute(i)}"`];
  if (e.color != null && Number.isFinite(e.color)) {
    t.push(`color="${Math.trunc(e.color).toString(16).toUpperCase()}"`);
  }
  return ` ${t.join(" ")}`;
}
__name(buildColorLayerAttributes, "buildColorLayerAttributes");
