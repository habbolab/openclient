function parseXmlElement(xml) {
  // patch 061-no-empty-xml-parse
  if (!String(xml).includes("<")) return null;
  // end patch 061-no-empty-xml-parse
  let documentElement = createDomParser().parseFromString(xml, "text/xml").documentElement;
  return documentElement == null || documentElement.tagName === "parsererror" ? null : documentElement;
}
__name(parseXmlElement, "parseXmlElement");
