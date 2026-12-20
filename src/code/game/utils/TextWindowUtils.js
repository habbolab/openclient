var TextWindowUtils = class TextWindowUtils {
  static {
    __name(this, "TextWindowUtils");
  }
  static setHTMLLinkStyle(textWindow, hoverColor, linkColor, activeColor, underline = true) {
    if (textWindow == null) return;
    let flashStyleSheet = new FlashStyleSheet();
    let hoverStyle = { color: TextWindowUtils.toHexString(hoverColor) };
    let linkStyle = { color: TextWindowUtils.toHexString(linkColor) };
    let activeStyle = { color: TextWindowUtils.toHexString(activeColor) };
    let visitedStyle = { textDecoration: "underline" };
    if (underline) {
      linkStyle.textDecoration = "underline";
    }
    flashStyleSheet.setStyle("a:link", linkStyle);
    flashStyleSheet.setStyle("a:hover", hoverStyle);
    flashStyleSheet.setStyle("a:active", activeStyle);
    flashStyleSheet.setStyle(".visited", visitedStyle);
    textWindow.styleSheet = flashStyleSheet;
  }
  static toHexString(color) {
    let hex = (color >>> 0).toString(16);
    for (; hex.length < 6;) hex = `0${hex}`;
    return `#${hex}`;
  }
};
