function parseXmlElement(a) {
  // patch 061-no-empty-xml-parse
  if (!String(a).includes("<")) return null;
  // end patch 061-no-empty-xml-parse
  let r = createDomParser().parseFromString(a, "text/xml").documentElement;
  return r == null || r.tagName === "parsererror" ? null : r;
}
__name(parseXmlElement, "parseXmlElement");
