var YouAreControllerMessageParser = class {
  static {
    __name(this, "YouAreControllerMessageParser");
  }
  _flatId = 0;
  _roomControllerLevel = 0;
  flush() {
    return true;
  }
  parse(e) {
    return e ? ((this._flatId = e.readInteger()), (this._roomControllerLevel = e.readInteger()), true) : false;
  }
  get flatId() {
    return this._flatId;
  }
  get roomControllerLevel() {
    return this._roomControllerLevel;
  }
};
