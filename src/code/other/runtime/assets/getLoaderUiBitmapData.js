function getLoaderUiBitmapData(i) {
  let e = loaderUiBitmapCache.get(i);
  if (e != null) return e.clone();
  let t = getLoaderUiAssetLibrary();
  if (t == null) throw new Error(`HabboLoaderUI asset library is not loaded. Tried to resolve "${i}".`);
  let a = t.getAssetByName(i)?.content;
  if (a == null) throw new Error(`HabboLoaderUI asset "${i}" is missing from the preloaded asset library.`);
  let s = decodeLoaderUiAssetContent(a);
  loaderUiBitmapCache.set(i, s);
  return s.clone();
}
__name(getLoaderUiBitmapData, "getLoaderUiBitmapData");
function decodeLoaderUiAssetContent(i) {
  if (i instanceof BitmapData) return i.clone();
  if (i instanceof ByteArray) {
    let e = ByteArray.fromBytesCopy(i.toUint8Array().slice());
    e.position = 0;
    return loaderUiPngDecoder.decode(e);
  }
  if (i instanceof Uint8Array) return loaderUiPngDecoder.decode(ByteArray.fromBytesCopy(i));
  throw new Error(`Unsupported HabboLoaderUI asset content type: ${typeof i}`);
}
__name(decodeLoaderUiAssetContent, "decodeLoaderUiAssetContent");
