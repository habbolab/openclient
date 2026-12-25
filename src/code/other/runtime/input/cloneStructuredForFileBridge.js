function cloneStructuredForFileBridge(i) {
  return typeof structuredClone == "function" ? structuredClone(i) : i;
}
__name(cloneStructuredForFileBridge, "cloneStructuredForFileBridge");
