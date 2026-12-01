function getSharedXmlDocument() {
  sharedXmlDocument != null ||
    (typeof document < "u" && document.implementation?.createDocument != null
      ? (sharedXmlDocument = document.implementation.createDocument(null, "__flash_xml__", null))
      : (sharedXmlDocument = createDomParser().parseFromString("<__flash_xml__/>", "text/xml")));
  return sharedXmlDocument;
}
__name(getSharedXmlDocument, "getSharedXmlDocument");
