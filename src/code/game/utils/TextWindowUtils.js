var TextWindowUtils = class TextWindowUtils {
  static {
    __name(this, "TextWindowUtils");
  }
  static setHTMLLinkStyle(e, t, r, a, s = true) {
    if (e == null) return;
    let o = new FlashStyleSheet();
    let d = { color: TextWindowUtils.toHexString(t) };
    let c = { color: TextWindowUtils.toHexString(r) };
    let f = { color: TextWindowUtils.toHexString(a) };
    let l = { textDecoration: "underline" };
    if (s) {
      c.textDecoration = "underline";
    }
    o.setStyle("a:link", c);
    o.setStyle("a:hover", d);
    o.setStyle("a:active", f);
    o.setStyle(".visited", l);
    e.styleSheet = o;
  }
  static toHexString(e) {
    let t = (e >>> 0).toString(16);
    for (; t.length < 6;) t = `0${t}`;
    return `#${t}`;
  }
};
