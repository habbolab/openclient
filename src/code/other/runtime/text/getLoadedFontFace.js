function getLoadedFontFace(i, e = "400", t = "normal") {
  return loadedFontFacesByKey.get(fontFaceKey(i, e, t)) ?? null;
}
__name(getLoadedFontFace, "getLoadedFontFace");
