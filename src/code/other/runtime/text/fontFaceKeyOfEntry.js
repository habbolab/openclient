function fontFaceKeyOfEntry(i) {
  return fontFaceKey(i.family, i.weight ?? "400", i.style ?? "normal");
}
__name(fontFaceKeyOfEntry, "fontFaceKeyOfEntry");
