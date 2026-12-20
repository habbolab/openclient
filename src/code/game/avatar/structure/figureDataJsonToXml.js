function figureDataJsonToXml(i) {
  let figuredata = JSON.parse(i).figuredata;
  if (figuredata == null || typeof figuredata != "object" || Array.isArray(figuredata)) return null;
  let documentElement = new DOMParser().parseFromString("<figuredata/>", "text/xml").documentElement;
  appendJsonObjectToXmlElement(documentElement, figuredata);
  return documentElement;
}
__name(figureDataJsonToXml, "figureDataJsonToXml");
