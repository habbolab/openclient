function getXmlBooleanAttribute(i, e, t = false) {
  let xmlAttribute = getXmlAttribute(i, e, "");
  return xmlAttribute === "" ? t : xmlAttribute === "true" || xmlAttribute === "1";
}
__name(getXmlBooleanAttribute, "getXmlBooleanAttribute");
