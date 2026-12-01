function toXmlElement(i) {
  return i == null ? null : i instanceof Element ? i : i.toDomElement();
}
__name(toXmlElement, "toXmlElement");
