function appendJsonChildElement(i, e, t) {
  let r = i.ownerDocument.createElement(e);
  if (t != null && typeof t == "object" && !Array.isArray(t)) {
    appendJsonObjectToXmlElement(r, t);
  } else {
    if (t != null) {
      r.textContent = String(t);
    }
  }
  i.appendChild(r);
}
__name(appendJsonChildElement, "appendJsonChildElement");
