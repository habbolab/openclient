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
    // patch 080-protocol-140-compat
    if (e.bytesAvailable >= 4) {
      let t = e.readInteger();
      for (let r = 0; r < t; r++) {
        e.readInteger();
        e.readString();
        e.readBoolean();
      }
    }
    // end patch 080-protocol-140-compat
    return true;
  }
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
