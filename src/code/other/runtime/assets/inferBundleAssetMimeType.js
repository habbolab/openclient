function inferBundleAssetMimeType(fileName) {
  let lowerCaseName = fileName.toLowerCase();
  return lowerCaseName.endsWith(".json")
    ? "application/json"
    : lowerCaseName.endsWith(".xml")
      ? "text/xml"
      : lowerCaseName.endsWith(".txt")
        ? "text/plain"
        : lowerCaseName.endsWith(".html") || lowerCaseName.endsWith(".htm")
          ? "text/html"
          : lowerCaseName.endsWith(".png")
            ? "image/png"
            : lowerCaseName.endsWith(".jpg") || lowerCaseName.endsWith(".jpeg")
              ? "image/jpeg"
              : lowerCaseName.endsWith(".gif")
                ? "image/gif"
                : "application/octet-stream";
}
__name(inferBundleAssetMimeType, "inferMimeTypeFromFileName");
function inferLibraryNameFromAssets(assets) {
  let jsonAsset = assets.find((asset) => asset.mimeType === "application/json");
  return jsonAsset ? stripExtension(jsonAsset.name) : "asset-library";
}
__name(inferLibraryNameFromAssets, "inferLibraryNameFromAssets");
