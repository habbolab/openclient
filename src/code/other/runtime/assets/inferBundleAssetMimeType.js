function inferBundleAssetMimeType(i) {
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
__name(inferBundleAssetMimeType, "inferMimeTypeFromFileName");
function inferLibraryNameFromAssets(i) {
  let e = i.find((t) => t.mimeType === "application/json");
  return e ? stripExtension(e.name) : "asset-library";
}
__name(inferLibraryNameFromAssets, "inferLibraryNameFromAssets");
