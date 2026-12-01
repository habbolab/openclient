function registerFontBytes(i, e, t, r) {
  let a = createFontKey(i, e, t);
  fontBytesByKey.set(a, r.slice(0));
  fontMetricsByKey.delete(a);
  parsedFontsByKey.delete(a);
}
__name(registerFontBytes, "registerFontBytes");
