function serializeDomNode(node) {
  return node == null
    ? ""
    : typeof XMLSerializer < "u"
      ? new XMLSerializer().serializeToString(node)
      : (node.textContent ?? "");
}
__name(serializeDomNode, "serializeDomNode");
