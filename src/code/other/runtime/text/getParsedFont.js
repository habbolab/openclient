function getParsedFont(i, e, t) {
  let fontKey = createFontKey(i, e, t);
  let a = parsedFontsByKey.get(fontKey);
  if (a != null) return a;
  let s = fontBytesByKey.get(fontKey);
  if (s == null) return null;
  let o = opentype.parse(s.slice(0));
  parsedFontsByKey.set(fontKey, o);
  return o;
}
__name(getParsedFont, "getParsedFont");
