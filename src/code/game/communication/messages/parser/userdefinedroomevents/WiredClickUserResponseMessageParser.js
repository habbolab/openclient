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
  parse(wrapper) {
    this._index = wrapper.readInteger();
    this._openMenu = wrapper.readBoolean();
    this.menu = WiredContextMenuParser.parseMenuItems(wrapper);
    return true;
  }
  get index() {
    return this._index;
  }
  get openMenu() {
    return this._openMenu;
  }
};
