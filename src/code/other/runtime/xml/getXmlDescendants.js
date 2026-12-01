function getXmlDescendants(i, e) {
  let t = toXmlElement(i);
  return t == null ? [] : Array.from(t.getElementsByTagName(e));
}
__name(getXmlDescendants, "getXmlDescendants");
