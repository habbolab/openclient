function pushStringAttribute(i, e, t) {
  if (!(typeof t != "string" || t === "")) {
    i.push(`${e}="${escapeXmlAttribute(t)}"`);
  }
}
__name(pushStringAttribute, "pushStringAttribute");
