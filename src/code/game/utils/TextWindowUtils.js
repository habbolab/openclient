var TextWindowUtils = class TextWindowUtils {
  static {
    __name(this, "TextWindowUtils");
  }
  static setHTMLLinkStyle(textWindow, t, r, a, s = true) {
    if (textWindow == null) return;
    let flashStyleSheet = new FlashStyleSheet();
    let d = { color: TextWindowUtils.toHexString(t) };
    let c = { color: TextWindowUtils.toHexString(r) };
    let f = { color: TextWindowUtils.toHexString(a) };
    let l = { textDecoration: "underline" };
    if (s) {
      c.textDecoration = "underline";
    }
    flashStyleSheet.setStyle("a:link", c);
    flashStyleSheet.setStyle("a:hover", d);
    flashStyleSheet.setStyle("a:active", f);
    flashStyleSheet.setStyle(".visited", l);
    textWindow.styleSheet = flashStyleSheet;
  }
  static toHexString(e) {
    let t = (e >>> 0).toString(16);
    for (; t.length < 6;) t = `0${t}`;
    return `#${t}`;
  }
};
