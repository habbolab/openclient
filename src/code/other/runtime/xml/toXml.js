function toXml(source) {
  if (typeof source == "string") {
    let element = source.length === 0 ? null : parseXmlElement(source);
    element?.remove();
    return new XML(element);
  }
  let coerced = coerceToXml(source);
  return coerced instanceof XML
    ? coerced.clone()
    : typeof coerced == "string"
      ? new XML(parseXmlElement(coerced))
      : new XML(null);
}
__name(toXml, "toXml");
