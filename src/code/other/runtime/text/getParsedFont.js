function getParsedFont(i, e, t) {
  let r = createFontKey(i, e, t);
  let a = parsedFontsByKey.get(r);
  if (a != null) return a;
  let s = fontBytesByKey.get(r);
  if (s == null) return null;
  let o = opentype.parse(s.slice(0));
  parsedFontsByKey.set(r, o);
  return o;
}
__name(getParsedFont, "getParsedFont");
