var WiredClickUserResponseMessageParser = class {
  static {
    __name(this, "WiredClickUserResponseMessageParser");
  }
  menu = null;
  _index = 0;
  _openMenu = false;
  flush() {
    this.menu = null;
    this._index = 0;
    this._openMenu = false;
    return true;
  }
  parse(e) {
    this._index = e.readInteger();
    this._openMenu = e.readBoolean();
    this.menu = _i9c6dc5fe9cfe2d._r1dc2661cafc9e2(e);
    return true;
  }
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
