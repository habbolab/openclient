function getLoaderUiBitmapData(assetName) {
  let cachedBitmap = loaderUiBitmapCache.get(assetName);
  if (cachedBitmap != null) return cachedBitmap.clone();
  let loaderUiAssetLibrary = getLoaderUiAssetLibrary();
  if (loaderUiAssetLibrary == null)
    throw new Error(`HabboLoaderUI asset library is not loaded. Tried to resolve "${assetName}".`);
  let content = loaderUiAssetLibrary.getAssetByName(assetName)?.content;
  if (content == null)
    throw new Error(`HabboLoaderUI asset "${assetName}" is missing from the preloaded asset library.`);
  let bitmapData = decodeLoaderUiAssetContent(content);
  loaderUiBitmapCache.set(assetName, bitmapData);
  return bitmapData.clone();
}
__name(getLoaderUiBitmapData, "getLoaderUiBitmapData");
function decodeLoaderUiAssetContent(content) {
  if (content instanceof BitmapData) return content.clone();
  if (content instanceof ByteArray) {
    let byteArray = ByteArray.fromBytesCopy(content.toUint8Array().slice());
    byteArray.position = 0;
    return loaderUiPngDecoder.decode(byteArray);
  }
  if (content instanceof Uint8Array) return loaderUiPngDecoder.decode(ByteArray.fromBytesCopy(content));
  throw new Error(`Unsupported HabboLoaderUI asset content type: ${typeof content}`);
}
__name(decodeLoaderUiAssetContent, "decodeLoaderUiAssetContent");
