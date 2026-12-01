var WiredUserClickHandledEvent = class extends FlashEvent {
  static {
    __name(this, "WiredUserClickHandledEvent");
  }
  static WIRED_USER_CLICK_HANDLED = "WIRED_USER_CLICK_HANDLED";
  _index;
  _openMenu;
  constructor(e, t, r, a = false, s = false) {
    super(e, a, s);
    this._index = t;
    this._openMenu = r;
  }
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
