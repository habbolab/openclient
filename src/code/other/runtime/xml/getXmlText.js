function getXmlText(source, fallback = "") {
  let element = toXmlElement(source);
  return element == null ? fallback : (element.textContent?.trim() ?? fallback);
}
__name(getXmlText, "getXmlText");
