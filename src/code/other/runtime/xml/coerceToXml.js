function coerceToXml(i) {
  if (i instanceof XML) return i;
  if (typeof i == "string") {
    let e = parseXmlElement(i);
    return e != null ? new XML(e) : i;
  }
  if (i instanceof Element || i instanceof Attr || i instanceof Text) return new XML(i);
  if (i != null && typeof i == "object" && "toDomElement" in i) {
    let e = i.toDomElement();
    return e != null ? new XML(e) : null;
  }
  return i == null ? null : String(i);
}
__name(coerceToXml, "coerceToXml");
