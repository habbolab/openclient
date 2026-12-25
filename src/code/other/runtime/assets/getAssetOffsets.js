function getAssetOffsets(unused, assetName, offsetData) {
  let offsetX = offsetData.x != null ? Math.trunc(offsetData.x) : null;
  let offsetY = offsetData.y != null ? Math.trunc(offsetData.y) : null;
  return { offsetX, offsetY };
}
__name(getAssetOffsets, "getAssetOffsets");
