function appendJsonChildElement(parent, tagName, value) {
  let element = parent.ownerDocument.createElement(tagName);
  if (value != null && typeof value == "object" && !Array.isArray(value)) {
    appendJsonObjectToXmlElement(element, value);
  } else {
    if (value != null) {
      element.textContent = String(value);
    }
  }
  parent.appendChild(element);
}
__name(appendJsonChildElement, "appendJsonChildElement");
