function getXmlFloatAttribute(i, e, t = 0) {
  let r = getXmlAttribute(i, e, "");
  if (r === "") return t;
  let a = Number.parseFloat(r);
  return Number.isNaN(a) ? t : a;
}
__name(getXmlFloatAttribute, "getXmlFloatAttribute");
