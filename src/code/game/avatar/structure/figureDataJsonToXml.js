function figureDataJsonToXml(i) {
  let t = JSON.parse(i).figuredata;
  if (t == null || typeof t != "object" || Array.isArray(t)) return null;
  let a = new DOMParser().parseFromString("<figuredata/>", "text/xml").documentElement;
  appendJsonObjectToXmlElement(a, t);
  return a;
}
__name(figureDataJsonToXml, "figureDataJsonToXml");
