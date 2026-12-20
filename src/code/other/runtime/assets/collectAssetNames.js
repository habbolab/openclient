function collectAssetNames(assets) {
  let names = new Set();
  for (let asset of assets) names.add(asset.name);
  return names;
}
__name(collectAssetNames, "collectAssetNames");
