function pushStringAttribute(parts, name, value) {
  if (!(typeof value != "string" || value === "")) {
    parts.push(`${name}="${escapeXmlAttribute(value)}"`);
  }
}
__name(pushStringAttribute, "pushStringAttribute");
