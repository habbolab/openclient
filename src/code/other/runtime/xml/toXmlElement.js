function toXmlElement(source) {
  return source == null ? null : source instanceof Element ? source : source.toDomElement();
}
__name(toXmlElement, "toXmlElement");
