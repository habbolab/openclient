function normalizeRelativePath(path) {
  return path.replace(/\\/g, "/").replace(/^\/+/, "");
}
__name(normalizeRelativePath, "normalizeRelativePath");
