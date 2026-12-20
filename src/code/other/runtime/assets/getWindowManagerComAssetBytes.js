function getWindowManagerComAssetBytes(i, e) {
  let content = i.getAssetByName(e)?.content;
  if (content == null)
    throw new Error(`HabboWindowManagerCom asset "${e}" is missing from the preloaded asset library.`);
  return assetContentToByteArray(content);
}
__name(getWindowManagerComAssetBytes, "getWindowManagerComAssetBytes");
