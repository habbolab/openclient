function registerFontBytes(family, weight, style, bytes) {
  let fontKey = createFontKey(family, weight, style);
  fontBytesByKey.set(fontKey, bytes.slice(0));
  fontMetricsByKey.delete(fontKey);
  parsedFontsByKey.delete(fontKey);
}
__name(registerFontBytes, "registerFontBytes");
