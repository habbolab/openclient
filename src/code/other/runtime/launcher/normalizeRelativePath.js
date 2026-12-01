function normalizeRelativePath(i) {
  return i.replace(/\\/g, "/").replace(/^\/+/, "");
}
__name(normalizeRelativePath, "normalizeRelativePath");
