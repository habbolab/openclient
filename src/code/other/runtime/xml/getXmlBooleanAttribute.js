function getXmlBooleanAttribute(xml, name, fallback = false) {
  let xmlAttribute = getXmlAttribute(xml, name, "");
  return xmlAttribute === "" ? fallback : xmlAttribute === "true" || xmlAttribute === "1";
}
__name(getXmlBooleanAttribute, "getXmlBooleanAttribute");
