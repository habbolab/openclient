function findNativeFont(i) {
  let fontKey = createFontKey(i.fontFamily, i.bold ? "700" : "400", i.italic ? "italic" : "normal");
  let t = nativeFontsByKey.get(fontKey);
  return (
    t ||
    (i.fontFamily.toLowerCase() === "ubuntucondensed" && !i.italic
      ? (nativeFontsByKey.get(createFontKey(i.fontFamily, "400", "normal")) ?? null)
      : /^volter(?: bold)?$/i.test(i.fontFamily)
        ? (nativeFontsByKey.get(createFontKey(i.fontFamily, i.bold ? "700" : "400", "normal")) ??
          nativeFontsByKey.get(createFontKey(i.fontFamily, "400", "normal")) ??
          null)
        : null)
  );
}
__name(findNativeFont, "findNativeFont");
