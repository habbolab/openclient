function claimAssetName(i, e, t) {
  return e.has(i) || t.has(i) ? false : (t.add(i), true);
}
__name(claimAssetName, "claimAssetName");
