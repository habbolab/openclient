function createDomElement(i, e = null, t = null) {
  let element = (t ?? getSharedXmlDocument()).createElement(i);
  if (e != null)
    for (let [s, o] of Object.entries(e))
      if (o != null) {
        element.setAttribute(s, String(o));
      }
  return element;
}
__name(createDomElement, "createDomElement");
