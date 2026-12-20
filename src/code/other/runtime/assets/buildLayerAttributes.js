function buildLayerAttributes(layerId, layer) {
  let attributes = [`id="${escapeXmlAttribute(layerId)}"`];
  if (layer.alpha != null) {
    attributes.push(`alpha="${Math.trunc(layer.alpha)}"`);
  }
  if (layer.x != null) {
    attributes.push(`x="${Math.trunc(layer.x)}"`);
  }
  if (layer.y != null) {
    attributes.push(`y="${Math.trunc(layer.y)}"`);
  }
  if (layer.z != null) {
    attributes.push(`z="${Math.trunc(layer.z)}"`);
  }
  if (layer.ink != null && layer.ink !== "") {
    attributes.push(`ink="${escapeXmlAttribute(layer.ink)}"`);
  }
  if (layer.tag != null && layer.tag !== "") {
    attributes.push(`tag="${escapeXmlAttribute(layer.tag)}"`);
  }
  if (layer.ignoreMouse === true) {
    attributes.push('ignoreMouse="1"');
  }
  return ` ${attributes.join(" ")}`;
}
__name(buildLayerAttributes, "buildLayerAttributes");
