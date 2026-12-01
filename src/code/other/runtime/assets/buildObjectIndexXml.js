function buildObjectIndexXml(i, e) {
  let t = [`type="${escapeXmlAttribute(i)}"`];
  if (e.visualizationType != null && e.visualizationType !== "") {
    t.push(`visualization="${escapeXmlAttribute(e.visualizationType)}"`);
  }
  if (e.logicType != null && e.logicType !== "") {
    t.push(`logic="${escapeXmlAttribute(e.logicType)}"`);
  }
  return withXmlDeclaration(`<object ${t.join(" ")} />`);
}
__name(buildObjectIndexXml, "buildObjectIndexXml");
