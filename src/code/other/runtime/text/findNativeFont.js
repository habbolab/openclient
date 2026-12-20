function findNativeFont(options) {
  let fontKey = createFontKey(options.fontFamily, options.bold ? "700" : "400", options.italic ? "italic" : "normal");
  let nativeFontEntry = nativeFontsByKey.get(fontKey);
  return (
    nativeFontEntry ||
    (options.fontFamily.toLowerCase() === "ubuntucondensed" && !options.italic
      ? (nativeFontsByKey.get(createFontKey(options.fontFamily, "400", "normal")) ?? null)
      : /^volter(?: bold)?$/i.test(options.fontFamily)
        ? (nativeFontsByKey.get(createFontKey(options.fontFamily, options.bold ? "700" : "400", "normal")) ??
          nativeFontsByKey.get(createFontKey(options.fontFamily, "400", "normal")) ??
          null)
        : null)
  );
}
__name(findNativeFont, "findNativeFont");
