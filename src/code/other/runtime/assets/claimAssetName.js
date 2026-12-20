function claimAssetName(assetName, existingNames, claimedNames) {
  return existingNames.has(assetName) || claimedNames.has(assetName) ? false : (claimedNames.add(assetName), true);
}
__name(claimAssetName, "claimAssetName");
