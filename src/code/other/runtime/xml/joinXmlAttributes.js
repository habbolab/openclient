function joinXmlAttributes(attributes) {
  let parts = [];
  for (let [name, value] of attributes)
    if (value != null) {
      if (typeof value == "string") {
        if (value === "") continue;
        parts.push(`${name}="${escapeXmlAttribute(value)}"`);
        continue;
      }
      if (typeof value == "boolean") {
        parts.push(`${name}="${value ? 1 : 0}"`);
        continue;
      }
      parts.push(`${name}="${Math.trunc(value)}"`);
    }
  return parts.join(" ");
}
__name(joinXmlAttributes, "joinXmlAttributes");
