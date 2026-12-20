function getXmlIntAttribute(source, name, fallback = 0) {
  let xmlAttribute = getXmlAttribute(source, name, "");
  if (xmlAttribute === "") return fallback;
  let parsed = Number.parseInt(xmlAttribute, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}
__name(getXmlIntAttribute, "getXmlIntAttribute");
