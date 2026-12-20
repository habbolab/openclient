function importDomNode(node, targetDocument) {
  return targetDocument == null || node.ownerDocument === targetDocument
    ? node.cloneNode(true)
    : targetDocument.importNode != null
      ? targetDocument.importNode(node, true)
      : node.cloneNode(true);
}
__name(importDomNode, "importDomNode");
