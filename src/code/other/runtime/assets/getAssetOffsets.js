function getAssetOffsets(i, e, t) {
  let r = t.x != null ? Math.trunc(t.x) : null;
  let a = t.y != null ? Math.trunc(t.y) : null;
  return { offsetX: r, offsetY: a };
}
__name(getAssetOffsets, "getAssetOffsets");
