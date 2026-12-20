function getXmlIntAttribute(i, e, t = 0) {
  let xmlAttribute = getXmlAttribute(i, e, "");
  if (xmlAttribute === "") return t;
  let a = Number.parseInt(xmlAttribute, 10);
  return Number.isNaN(a) ? t : a;
}
__name(getXmlIntAttribute, "getXmlIntAttribute");
