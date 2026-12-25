function cloneStructuredForFileBridge(value) {
  return typeof structuredClone == "function" ? structuredClone(value) : value;
}
__name(cloneStructuredForFileBridge, "cloneStructuredForFileBridge");
