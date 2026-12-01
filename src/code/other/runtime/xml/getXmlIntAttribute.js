function getXmlIntAttribute(i, e, t = 0) {
  let r = getXmlAttribute(i, e, "");
  if (r === "") return t;
  let a = Number.parseInt(r, 10);
  return Number.isNaN(a) ? t : a;
}
__name(getXmlIntAttribute, "getXmlIntAttribute");
