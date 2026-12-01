function decodeBundleEntryContent(i, e) {
  return i.includes("json")
    ? JSON.parse(decodeUtf8(e))
    : i.startsWith("text/") || i.includes("xml")
      ? decodeUtf8(e)
      : e;
}
__name(decodeBundleEntryContent, "decodeBundleEntryContent");
