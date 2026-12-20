var WindowTypeGuards = class WindowTypeGuards {
  static {
    __name(this, "WindowTypeGuards");
  }
  static isWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return typeof windowLike.dispose == "function" && typeof windowLike.name == "string";
  }
  static isWindowContainer(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      typeof windowLike.addChild == "function" &&
      typeof windowLike.getChildAt == "function" &&
      typeof windowLike.numChildren == "number"
    );
  }
  static isTextWindow(candidate) {
    return candidate != null && "text" in candidate;
  }
  static isLabelWindow(candidate) {
    return WindowTypeGuards.isTextWindow(candidate);
  }
  static isTextFieldWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return typeof windowLike.setSelection == "function" && "text" in windowLike;
  }
  static isItemListWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      typeof windowLike.addListItem == "function" &&
      typeof windowLike.getListItemAt == "function" &&
      typeof windowLike.removeListItemAt == "function"
    );
  }
  static isItemGridWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      typeof windowLike.addGridItem == "function" &&
      typeof windowLike.getGridItemAt == "function" &&
      typeof windowLike.removeGridItemAt == "function"
    );
  }
  static isScrollableItemListWindow(candidate) {
    return WindowTypeGuards.isItemListWindow(candidate) && "autoHideScrollBar" in candidate;
  }
  static isDropMenuWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      typeof windowLike.populate == "function" &&
      typeof windowLike.enumerateSelection == "function" &&
      typeof windowLike.openMenu == "function"
    );
  }
  static isCheckBoxWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      windowLike.type === WindowType.WINDOW_TYPE_CHECKBOX &&
      typeof windowLike.select == "function" &&
      typeof windowLike.unselect == "function"
    );
  }
  static isEnableableWindow(candidate) {
    return candidate != null && typeof candidate.enable == "function";
  }
  static isSelectableWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return (
      typeof windowLike.select == "function" &&
      typeof windowLike.unselect == "function" &&
      typeof windowLike.selector < "u"
    );
  }
  static isSelectorWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return typeof windowLike.getSelected == "function" && typeof windowLike.setSelected == "function";
  }
  static isTabContextWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return typeof windowLike.getTabItemAt == "function" && typeof windowLike.removeTabItem == "function";
  }
  static isRegionWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return typeof windowLike.addChild == "function" && typeof windowLike.addEventListener == "function";
  }
  static isWidgetWindow(candidate) {
    return candidate != null && "widget" in candidate;
  }
  static isFrameController(candidate) {
    return candidate != null && "helpPage" in candidate;
  }
  static isHeaderWindow(candidate) {
    if (candidate == null) return false;
    let windowLike = candidate;
    return "title" in windowLike && "controls" in windowLike;
  }
  static hasBackgroundProperty(candidate) {
    return candidate != null && "background" in candidate;
  }
  static isBitmapWrapperWindow(candidate) {
    return candidate != null && "bitmap" in candidate;
  }
  static isStaticBitmapWrapperWindow(candidate) {
    return candidate != null && "assetUri" in candidate;
  }
  static hasStyleProperty(candidate) {
    return candidate != null && "style" in candidate;
  }
};
