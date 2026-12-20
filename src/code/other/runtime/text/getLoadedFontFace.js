function getLoadedFontFace(family, weight = "400", style = "normal") {
  return loadedFontFacesByKey.get(fontFaceKey(family, weight, style)) ?? null;
}
__name(getLoadedFontFace, "getLoadedFontFace");
