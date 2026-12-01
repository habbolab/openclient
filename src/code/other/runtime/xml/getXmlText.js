function getXmlText(i, e = "") {
  let t = toXmlElement(i);
  return t == null ? e : (t.textContent?.trim() ?? e);
}
__name(getXmlText, "getXmlText");
