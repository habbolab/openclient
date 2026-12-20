function findPopupXmlAsset(assetProvider, assetName) {
  return assetProvider?.getAssetByName(`${assetName}_xml`) ?? assetProvider?.getAssetByName(assetName) ?? null;
}
__name(findPopupXmlAsset, "findPopupXmlAsset");
