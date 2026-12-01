function serializeDomNode(i) {
  return i == null ? "" : typeof XMLSerializer < "u" ? new XMLSerializer().serializeToString(i) : (i.textContent ?? "");
}
__name(serializeDomNode, "serializeDomNode");
