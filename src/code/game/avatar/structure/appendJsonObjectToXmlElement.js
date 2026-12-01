function appendJsonObjectToXmlElement(i, e) {
  for (let [t, r] of Object.entries(e))
    if (r != null) {
      if (t === "content") {
        i.textContent = String(r);
        continue;
      }
      if (Array.isArray(r)) {
        for (let a of r) appendJsonChildElement(i, t, a);
        continue;
      }
      if (typeof r == "object") {
        appendJsonChildElement(i, t, r);
        continue;
      }
      i.setAttribute(t, String(r));
    }
}
__name(appendJsonObjectToXmlElement, "appendJsonObjectToXmlElement");
