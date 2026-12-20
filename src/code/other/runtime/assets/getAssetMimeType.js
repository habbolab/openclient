function getAssetMimeType(asset) {
  return asset.declaration?.mimeType ?? "application/octet-stream";
}
__name(getAssetMimeType, "getAssetMimeType");
