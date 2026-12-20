function getXmlFloatAttribute(i, e, t = 0) {
  let xmlAttribute = getXmlAttribute(i, e, "");
  if (xmlAttribute === "") return t;
  let a = Number.parseFloat(xmlAttribute);
  return Number.isNaN(a) ? t : a;
}
__name(getXmlFloatAttribute, "getXmlFloatAttribute");
