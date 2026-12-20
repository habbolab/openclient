function coerceToXml(value) {
  if (value instanceof XML) return value;
  if (typeof value == "string") {
    let parsedElement = parseXmlElement(value);
    return parsedElement != null ? new XML(parsedElement) : value;
  }
  if (value instanceof Element || value instanceof Attr || value instanceof Text) return new XML(value);
  if (value != null && typeof value == "object" && "toDomElement" in value) {
    let domElement = value.toDomElement();
    return domElement != null ? new XML(domElement) : null;
  }
  return value == null ? null : String(value);
}
__name(coerceToXml, "coerceToXml");
