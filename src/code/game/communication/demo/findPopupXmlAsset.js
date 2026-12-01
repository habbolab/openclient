function findPopupXmlAsset(i, e) {
  return i?.getAssetByName(`${e}_xml`) ?? i?.getAssetByName(e) ?? null;
}
__name(findPopupXmlAsset, "findPopupXmlAsset");
