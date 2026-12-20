function decodeBundleEntryContent(mimeType, bytes) {
  return mimeType.includes("json")
    ? JSON.parse(decodeUtf8(bytes))
    : mimeType.startsWith("text/") || mimeType.includes("xml")
      ? decodeUtf8(bytes)
      : bytes;
}
__name(decodeBundleEntryContent, "decodeBundleEntryContent");
