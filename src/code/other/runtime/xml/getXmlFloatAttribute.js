function getXmlFloatAttribute(xml, name, fallback = 0) {
  let xmlAttribute = getXmlAttribute(xml, name, "");
  if (xmlAttribute === "") return fallback;
  let parsed = Number.parseFloat(xmlAttribute);
  return Number.isNaN(parsed) ? fallback : parsed;
}
__name(getXmlFloatAttribute, "getXmlFloatAttribute");
