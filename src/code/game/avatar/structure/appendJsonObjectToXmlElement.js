function appendJsonObjectToXmlElement(element, json) {
  for (let [key, value] of Object.entries(json))
    if (value != null) {
      if (key === "content") {
        element.textContent = String(value);
        continue;
      }
      if (Array.isArray(value)) {
        for (let item of value) appendJsonChildElement(element, key, item);
        continue;
      }
      if (typeof value == "object") {
        appendJsonChildElement(element, key, value);
        continue;
      }
      element.setAttribute(key, String(value));
    }
}
__name(appendJsonObjectToXmlElement, "appendJsonObjectToXmlElement");
