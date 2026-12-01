function getXmlAttribute(i, e, t = "") {
  let r = toXmlElement(i);
  return r == null ? t : (r.getAttribute(e) ?? t);
}
__name(getXmlAttribute, "getXmlAttribute");
