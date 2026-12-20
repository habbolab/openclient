function fontStringFromTextStyle(style) {
  let fontSize = typeof style.fontSize == "number" ? `${style.fontSize}px` : style.fontSize;
  let fontFamilies = style.fontFamily;
  if (!Array.isArray(style.fontFamily)) {
    fontFamilies = style.fontFamily.split(",");
  }
  for (let i = fontFamilies.length - 1; i >= 0; i--) {
    let family = fontFamilies[i].trim();
    if (!/([\"\'])[^\'\"]+\1/.test(family) && !genericFontFamilies.includes(family)) {
      family = `"${family}"`;
    }
    fontFamilies[i] = family;
  }
  return `${style.fontStyle} ${style.fontVariant} ${style.fontWeight} ${fontSize} ${fontFamilies.join(",")}`;
}
var genericFontFamilies;
var initFontStringFromTextStyle = __esm(() => {
  "use strict";

  genericFontFamilies = ["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui"];
  __name(fontStringFromTextStyle, "fontStringFromTextStyle");
});
