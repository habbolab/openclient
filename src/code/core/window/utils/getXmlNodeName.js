function getXmlNodeName(node) {
  return node.localName ?? node.tagName;
}
__name(getXmlNodeName, "getXmlNodeName");
