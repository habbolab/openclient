function appendJsonChildElement(i, e, t) {
  let element = i.ownerDocument.createElement(e);
  if (t != null && typeof t == "object" && !Array.isArray(t)) {
    appendJsonObjectToXmlElement(element, t);
  } else {
    if (t != null) {
      element.textContent = String(t);
    }
  }
  i.appendChild(element);
}
__name(appendJsonChildElement, "appendJsonChildElement");
