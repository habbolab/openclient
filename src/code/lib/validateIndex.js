function validateIndex(index, payloadLength) {
  if (index?.format !== "hab" || index.version !== habBundleVersion || !Array.isArray(index.entries))
    throw new Error("HAB asset bundle index has an invalid format or version.");
  if (index.entries.length > MAX_BUNDLE_ENTRIES)
    throw new Error(`HAB asset bundle exceeds the ${MAX_BUNDLE_ENTRIES}-entry safety limit.`);
  let entryNames = new Set();
  for (let entry of index.entries) {
    if (entry == null || typeof entry.name != "string" || entry.name === "" || typeof entry.mimeType != "string")
      throw new Error("HAB asset bundle contains an invalid entry descriptor.");
    if (entryNames.has(entry.name)) throw new Error(`HAB asset bundle contains duplicate entry "${entry.name}".`);
    entryNames.add(entry.name);
    if (entry.compression !== "none" && entry.compression !== "deflate")
      throw new Error(`HAB entry "${entry.name}" uses unsupported compression "${String(entry.compression)}".`);
    if (!isSafeLength(entry.offset) || !isSafeLength(entry.storedLength) || !isSafeLength(entry.originalLength))
      throw new Error(`HAB entry "${entry.name}" contains an invalid offset or length.`);
    if (entry.offset + entry.storedLength > payloadLength)
      throw new Error(`HAB entry "${entry.name}" exceeds the payload boundary.`);
  }
}
__name(validateIndex, "validateIndex");
function isSafeLength(value) {
  return Number.isSafeInteger(value) && value >= 0;
}
__name(isSafeLength, "isSafeLength");
function inferMimeTypeFromFileName(fileName) {
  let lowerName = fileName.toLowerCase();
  return lowerName.endsWith(".json")
    ? "application/json"
    : lowerName.endsWith(".xml")
      ? "text/xml"
      : lowerName.endsWith(".txt")
        ? "text/plain"
        : lowerName.endsWith(".html") || lowerName.endsWith(".htm")
          ? "text/html"
          : lowerName.endsWith(".png")
            ? "image/png"
            : lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")
              ? "image/jpeg"
              : lowerName.endsWith(".gif")
                ? "image/gif"
                : "application/octet-stream";
}
__name(inferMimeTypeFromFileName, "inferMimeTypeFromFileName");
