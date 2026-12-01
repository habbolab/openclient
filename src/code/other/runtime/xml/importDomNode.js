function importDomNode(i, e) {
  return e == null || i.ownerDocument === e
    ? i.cloneNode(true)
    : e.importNode != null
      ? e.importNode(i, true)
      : i.cloneNode(true);
}
__name(importDomNode, "importDomNode");
