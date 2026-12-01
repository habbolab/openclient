var WindowTypeGuards = class WindowTypeGuards {
  static {
    __name(this, "WindowTypeGuards");
  }
  static isWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.dispose == "function" && typeof t.name == "string";
  }
  static isWindowContainer(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.addChild == "function" && typeof t.getChildAt == "function" && typeof t.numChildren == "number";
  }
  static isTextWindow(e) {
    return e != null && "text" in e;
  }
  static isLabelWindow(e) {
    return WindowTypeGuards.isTextWindow(e);
  }
  static isTextFieldWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.setSelection == "function" && "text" in t;
  }
  static isItemListWindow(e) {
    if (e == null) return false;
    let t = e;
    return (
      typeof t.addListItem == "function" &&
      typeof t.getListItemAt == "function" &&
      typeof t.removeListItemAt == "function"
    );
  }
  static isItemGridWindow(e) {
    if (e == null) return false;
    let t = e;
    return (
      typeof t.addGridItem == "function" &&
      typeof t.getGridItemAt == "function" &&
      typeof t.removeGridItemAt == "function"
    );
  }
  static isScrollableItemListWindow(e) {
    return WindowTypeGuards.isItemListWindow(e) && "autoHideScrollBar" in e;
  }
  static isDropMenuWindow(e) {
    if (e == null) return false;
    let t = e;
    return (
      typeof t.populate == "function" && typeof t.enumerateSelection == "function" && typeof t.openMenu == "function"
    );
  }
  static isCheckBoxWindow(e) {
    if (e == null) return false;
    let t = e;
    return (
      t.type === WindowType.WINDOW_TYPE_CHECKBOX && typeof t.select == "function" && typeof t.unselect == "function"
    );
  }
  static isEnableableWindow(e) {
    return e != null && typeof e.enable == "function";
  }
  static isSelectableWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.select == "function" && typeof t.unselect == "function" && typeof t.selector < "u";
  }
  static isSelectorWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.getSelected == "function" && typeof t.setSelected == "function";
  }
  static isTabContextWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.getTabItemAt == "function" && typeof t.removeTabItem == "function";
  }
  static isRegionWindow(e) {
    if (e == null) return false;
    let t = e;
    return typeof t.addChild == "function" && typeof t.addEventListener == "function";
  }
  static isWidgetWindow(e) {
    return e != null && "widget" in e;
  }
  static isFrameController(e) {
    return e != null && "helpPage" in e;
  }
  static isHeaderWindow(e) {
    if (e == null) return false;
    let t = e;
    return "title" in t && "controls" in t;
  }
  static hasBackgroundProperty(e) {
    return e != null && "background" in e;
  }
  static isBitmapWrapperWindow(e) {
    return e != null && "bitmap" in e;
  }
  static isStaticBitmapWrapperWindow(e) {
    return e != null && "assetUri" in e;
  }
  static hasStyleProperty(e) {
    return e != null && "style" in e;
  }
};
