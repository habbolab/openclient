function fontStringFromTextStyle(i) {
  let e = typeof i.fontSize == "number" ? `${i.fontSize}px` : i.fontSize;
  let t = i.fontFamily;
  if (!Array.isArray(i.fontFamily)) {
    t = i.fontFamily.split(",");
  }
  for (let r = t.length - 1; r >= 0; r--) {
    let a = t[r].trim();
    if (!/([\"\'])[^\'\"]+\1/.test(a) && !genericFontFamilies.includes(a)) {
      a = `"${a}"`;
    }
    t[r] = a;
  }
  return `${i.fontStyle} ${i.fontVariant} ${i.fontWeight} ${e} ${t.join(",")}`;
}
var genericFontFamilies;
var initFontStringFromTextStyle = __esm(() => {
  "use strict";

  genericFontFamilies = ["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui"];
  __name(fontStringFromTextStyle, "fontStringFromTextStyle");
});
