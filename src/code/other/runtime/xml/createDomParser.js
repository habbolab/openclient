var sharedXmlDocument = null;
function createDomParser() {
  if (typeof DOMParser > "u") throw new Error("XML parsing requires DOMParser support.");
  return new DOMParser();
}
__name(createDomParser, "createDomParser");
