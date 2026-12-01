var WiredClickUserResponseMessageParser = class {
  static {
    __name(this, "WiredClickUserResponseMessageParser");
  }
  _index = 0;
  _openMenu = false;
  flush() {
    this._index = 0;
    this._openMenu = false;
    return true;
  }
  parse(e) {
    this._index = e.readInteger();
    this._openMenu = e.readBoolean();
    return true;
  }
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
