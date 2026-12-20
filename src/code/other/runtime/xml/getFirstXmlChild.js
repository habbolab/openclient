function getFirstXmlChild(xml, tagName) {
  return getXmlChildren(xml, tagName)[0] ?? null;
}
__name(getFirstXmlChild, "getFirstXmlChild");
