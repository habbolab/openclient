var WiredUserClickHandledEvent = class extends FlashEvent {
  constructor(type, index, openMenu, menu = [], bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.menu = menu;
    this._index = index;
    this._openMenu = openMenu;
  }
  static {
    __name(this, "WiredUserClickHandledEvent");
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
