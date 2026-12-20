function coerceToXml(value) {
  if (value instanceof XML) return value;
  if (typeof value == "string") {
    let e = parseXmlElement(value);
    return e != null ? new XML(e) : value;
  }
  if (value instanceof Element || value instanceof Attr || value instanceof Text) return new XML(value);
  if (value != null && typeof value == "object" && "toDomElement" in value) {
    let e = value.toDomElement();
    return e != null ? new XML(e) : null;
  }
  return value == null ? null : String(value);
}
__name(coerceToXml, "coerceToXml");
