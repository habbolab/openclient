function createDomElement(tagName, attributes = null, document = null) {
  let element = (document ?? getSharedXmlDocument()).createElement(tagName);
  if (attributes != null)
    for (let [name, value] of Object.entries(attributes))
      if (value != null) {
        element.setAttribute(name, String(value));
      }
  return element;
}
__name(createDomElement, "createDomElement");
