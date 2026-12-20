function getParsedFont(family, weight, style) {
  let fontKey = createFontKey(family, weight, style);
  let cachedFont = parsedFontsByKey.get(fontKey);
  if (cachedFont != null) return cachedFont;
  let fontBytes = fontBytesByKey.get(fontKey);
  if (fontBytes == null) return null;
  let parsedFont = opentype.parse(fontBytes.slice(0));
  parsedFontsByKey.set(fontKey, parsedFont);
  return parsedFont;
}
__name(getParsedFont, "getParsedFont");
