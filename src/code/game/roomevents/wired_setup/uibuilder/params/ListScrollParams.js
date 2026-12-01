var ListScrollParams = class {
  constructor(e, t, r, a = false, s = false) {
    this._alwaysShowScrollbar = e;
    this._minHeight = t;
    this._maxHeight = r;
    this._stickyFooter = a;
    this._stickyHeader = s;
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
