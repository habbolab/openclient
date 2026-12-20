function buildColorLayerAttributes(id, layer) {
  let attributes = [`id="${escapeXmlAttribute(id)}"`];
  if (layer.color != null && Number.isFinite(layer.color)) {
    attributes.push(`color="${Math.trunc(layer.color).toString(16).toUpperCase()}"`);
  }
  return ` ${attributes.join(" ")}`;
}
__name(buildColorLayerAttributes, "buildColorLayerAttributes");
