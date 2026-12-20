function registerFontBytes(i, e, t, r) {
  let fontKey = createFontKey(i, e, t);
  fontBytesByKey.set(fontKey, r.slice(0));
  fontMetricsByKey.delete(fontKey);
  parsedFontsByKey.delete(fontKey);
}
__name(registerFontBytes, "registerFontBytes");
