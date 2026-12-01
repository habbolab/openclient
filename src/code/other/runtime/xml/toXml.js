function toXml(i) {
  if (typeof i == "string") {
    let t = i.length === 0 ? null : parseXmlElement(i);
    t?.remove();
    return new XML(t);
  }
  let e = coerceToXml(i);
  return e instanceof XML ? e.clone() : typeof e == "string" ? new XML(parseXmlElement(e)) : new XML(null);
}
__name(toXml, "toXml");
