var ListScrollParams = class ListScrollParams {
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
  static STICKY = new ListScrollParams(false, 0, Number.MAX_SAFE_INTEGER, true, true);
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
