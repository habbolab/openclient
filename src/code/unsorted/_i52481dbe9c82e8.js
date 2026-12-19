var _i52481dbe9c82e8 = class extends FlashEvent {
  constructor(t, r, a, s = [], o = false, d = false) {
    super(t, o, d);
    this.menu = s;
    this._index = r;
    this._openMenu = a;
  }
  static {
    __name(this, "_i52481dbe9c82e8");
  }
  static WIRED_USER_CLICK_HANDLED = "WIRED_USER_CLICK_HANDLED";
  _index;
  _openMenu;
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
