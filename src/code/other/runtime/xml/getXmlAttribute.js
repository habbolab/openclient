function getXmlAttribute(xml, name, fallback = "") {
  let element = toXmlElement(xml);
  return element == null ? fallback : (element.getAttribute(name) ?? fallback);
}
__name(getXmlAttribute, "getXmlAttribute");
