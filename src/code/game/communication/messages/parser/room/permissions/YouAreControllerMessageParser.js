var YouAreControllerMessageParser = class {
  static {
    __name(this, "YouAreControllerMessageParser");
  }
  _flatId = 0;
  _roomControllerLevel = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._flatId = wrapper.readInteger()), (this._roomControllerLevel = wrapper.readInteger()), true)
      : false;
  }
  get flatId() {
    return this._flatId;
  }
  get roomControllerLevel() {
    return this._roomControllerLevel;
  }
};
