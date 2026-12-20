function buildObjectIndexXml(objectType, definition) {
  let attributes = [`type="${escapeXmlAttribute(objectType)}"`];
  if (definition.visualizationType != null && definition.visualizationType !== "") {
    attributes.push(`visualization="${escapeXmlAttribute(definition.visualizationType)}"`);
  }
  if (definition.logicType != null && definition.logicType !== "") {
    attributes.push(`logic="${escapeXmlAttribute(definition.logicType)}"`);
  }
  return withXmlDeclaration(`<object ${attributes.join(" ")} />`);
}
__name(buildObjectIndexXml, "buildObjectIndexXml");
