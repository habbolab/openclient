function isGeneratedDataAssetName(i, e) {
  return i === "index" || i === `${e}_assets` || i === `${e}_logic` || i === `${e}_visualization` || i === `${e}_index`;
}
__name(isGeneratedDataAssetName, "isGeneratedDataAssetName");
