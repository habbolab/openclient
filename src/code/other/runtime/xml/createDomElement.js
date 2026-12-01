function createDomElement(i, e = null, t = null) {
  let a = (t ?? getSharedXmlDocument()).createElement(i);
  if (e != null)
    for (let [s, o] of Object.entries(e))
      if (o != null) {
        a.setAttribute(s, String(o));
      }
  return a;
}
__name(createDomElement, "createDomElement");
