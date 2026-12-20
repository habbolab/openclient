function getWindowManagerComAssetBytes(assetLibrary, assetName) {
  let content = assetLibrary.getAssetByName(assetName)?.content;
  if (content == null)
    throw new Error(`HabboWindowManagerCom asset "${assetName}" is missing from the preloaded asset library.`);
  return assetContentToByteArray(content);
}
__name(getWindowManagerComAssetBytes, "getWindowManagerComAssetBytes");
