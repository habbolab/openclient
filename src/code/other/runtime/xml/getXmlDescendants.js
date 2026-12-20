function getXmlDescendants(xml, tagName) {
  let element = toXmlElement(xml);
  return element == null ? [] : Array.from(element.getElementsByTagName(tagName));
}
__name(getXmlDescendants, "getXmlDescendants");
