function fontStringFromTextStyle(i) {
  let fontSize = typeof i.fontSize == "number" ? `${i.fontSize}px` : i.fontSize;
  let fontFamilies = i.fontFamily;
  if (!Array.isArray(i.fontFamily)) {
    fontFamilies = i.fontFamily.split(",");
  }
  for (let i = fontFamilies.length - 1; i >= 0; i--) {
    let family = fontFamilies[i].trim();
    if (!/([\"\'])[^\'\"]+\1/.test(family) && !genericFontFamilies.includes(family)) {
      family = `"${family}"`;
    }
    fontFamilies[i] = family;
  }
  return `${i.fontStyle} ${i.fontVariant} ${i.fontWeight} ${fontSize} ${fontFamilies.join(",")}`;
}
var genericFontFamilies;
var initFontStringFromTextStyle = __esm(() => {
  "use strict";

  genericFontFamilies = ["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui"];
  __name(fontStringFromTextStyle, "fontStringFromTextStyle");
});
