function createXmlElement(tagName, attributes = null, document = null) {
  return new XML(createDomElement(tagName, attributes, document));
}
__name(createXmlElement, "createXmlElement");
