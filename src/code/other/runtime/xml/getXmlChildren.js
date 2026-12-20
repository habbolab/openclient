function getXmlChildren(xml, tagName) {
  let element = toXmlElement(xml);
  if (element == null) return [];
  let children = Array.from(element.children);
  return tagName == null ? children : children.filter((a) => a.tagName === tagName);
}
__name(getXmlChildren, "getXmlChildren");
