var ListScrollParams = class {
  constructor(e, t, r, a = false, s = false) {
    this._r3d4b1e795275db = e;
    this._minHeight = t;
    this._maxHeight = r;
    this._r6d529eb7262c0e = a;
    this._rd08ae126283188 = s;
  }
  static {
    __name(this, "ListScrollParams");
  }
  get alwaysShowScrollbar() {
    return this._r3d4b1e795275db;
  }
  get minHeight() {
    return this._minHeight;
  }
  get maxHeight() {
    return this._maxHeight;
  }
  get stickyFooter() {
    return this._r6d529eb7262c0e;
  }
  get stickyHeader() {
    return this._rd08ae126283188;
  }
};
