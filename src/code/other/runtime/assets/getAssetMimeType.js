function getAssetMimeType(i) {
  return i.declaration?.mimeType ?? "application/octet-stream";
}
__name(getAssetMimeType, "getAssetMimeType");
