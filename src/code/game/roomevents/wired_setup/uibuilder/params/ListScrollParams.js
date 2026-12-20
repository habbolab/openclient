var ListScrollParams = class {
  constructor(alwaysShowScrollbar, minHeight, maxHeight, stickyFooter = false, stickyHeader = false) {
    this._alwaysShowScrollbar = alwaysShowScrollbar;
    this._minHeight = minHeight;
    this._maxHeight = maxHeight;
    this._stickyFooter = stickyFooter;
    this._stickyHeader = stickyHeader;
  }
  static {
    __name(this, "ListScrollParams");
  }
  get alwaysShowScrollbar() {
    return this._alwaysShowScrollbar;
  }
  get minHeight() {
    return this._minHeight;
  }
  get maxHeight() {
    return this._maxHeight;
  }
  get stickyFooter() {
    return this._stickyFooter;
  }
  get stickyHeader() {
    return this._stickyHeader;
  }
};
