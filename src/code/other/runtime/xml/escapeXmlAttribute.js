function escapeXmlAttribute(i) {
  return i.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
__name(escapeXmlAttribute, "escapeXmlAttribute");
