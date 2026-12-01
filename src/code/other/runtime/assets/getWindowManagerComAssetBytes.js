function getWindowManagerComAssetBytes(i, e) {
  let r = i.getAssetByName(e)?.content;
  if (r == null) throw new Error(`HabboWindowManagerCom asset "${e}" is missing from the preloaded asset library.`);
  return assetContentToByteArray(r);
}
__name(getWindowManagerComAssetBytes, "getWindowManagerComAssetBytes");
