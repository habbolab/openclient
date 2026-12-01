function findEnvironmentXmlAsset(i, e) {
  return i?.getAssetByName(`${e}_xml`) ?? i?.getAssetByName(e) ?? null;
}
__name(findEnvironmentXmlAsset, "findPopupXmlAsset");
