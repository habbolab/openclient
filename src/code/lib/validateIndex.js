function validateIndex(i, e) {
  if (i?.format !== "hab" || i.version !== habBundleVersion || !Array.isArray(i.entries))
    throw new Error("HAB asset bundle index has an invalid format or version.");
  if (i.entries.length > MAX_BUNDLE_ENTRIES)
    throw new Error(`HAB asset bundle exceeds the ${MAX_BUNDLE_ENTRIES}-entry safety limit.`);
  let t = new Set();
  for (let r of i.entries) {
    if (r == null || typeof r.name != "string" || r.name === "" || typeof r.mimeType != "string")
      throw new Error("HAB asset bundle contains an invalid entry descriptor.");
    if (t.has(r.name)) throw new Error(`HAB asset bundle contains duplicate entry "${r.name}".`);
    t.add(r.name);
    if (r.compression !== "none" && r.compression !== "deflate")
      throw new Error(`HAB entry "${r.name}" uses unsupported compression "${String(r.compression)}".`);
    if (!isSafeLength(r.offset) || !isSafeLength(r.storedLength) || !isSafeLength(r.originalLength))
      throw new Error(`HAB entry "${r.name}" contains an invalid offset or length.`);
    if (r.offset + r.storedLength > e) throw new Error(`HAB entry "${r.name}" exceeds the payload boundary.`);
  }
}
__name(validateIndex, "validateIndex");
function isSafeLength(i) {
  return Number.isSafeInteger(i) && i >= 0;
}
__name(isSafeLength, "isSafeLength");
function inferMimeTypeFromFileName(i) {
  let e = i.toLowerCase();
  return e.endsWith(".json")
    ? "application/json"
    : e.endsWith(".xml")
      ? "text/xml"
      : e.endsWith(".txt")
        ? "text/plain"
        : e.endsWith(".html") || e.endsWith(".htm")
          ? "text/html"
          : e.endsWith(".png")
            ? "image/png"
            : e.endsWith(".jpg") || e.endsWith(".jpeg")
              ? "image/jpeg"
              : e.endsWith(".gif")
                ? "image/gif"
                : "application/octet-stream";
}
__name(inferMimeTypeFromFileName, "inferMimeTypeFromFileName");
