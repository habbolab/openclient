function parseXmlElement(a) {
  // patch 061-no-empty-xml-parse
  if (!String(a).includes("<")) return null;
  // end patch 061-no-empty-xml-parse
  let documentElement = createDomParser().parseFromString(a, "text/xml").documentElement;
  return documentElement == null || documentElement.tagName === "parsererror" ? null : documentElement;
}
__name(parseXmlElement, "parseXmlElement");
