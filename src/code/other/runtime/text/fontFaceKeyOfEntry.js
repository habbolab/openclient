function fontFaceKeyOfEntry(entry) {
  return fontFaceKey(entry.family, entry.weight ?? "400", entry.style ?? "normal");
}
__name(fontFaceKeyOfEntry, "fontFaceKeyOfEntry");
