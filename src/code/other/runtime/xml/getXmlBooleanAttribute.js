function getXmlBooleanAttribute(i, e, t = false) {
  let r = getXmlAttribute(i, e, "");
  return r === "" ? t : r === "true" || r === "1";
}
__name(getXmlBooleanAttribute, "getXmlBooleanAttribute");
