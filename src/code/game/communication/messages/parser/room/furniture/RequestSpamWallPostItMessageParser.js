var RequestSpamWallPostItMessageParser = class {
  static {
    __name(this, "RequestSpamWallPostItMessageParser");
  }
  _itemId = -1;
  _location = "";
  get itemId() {
    return this._itemId;
  }
  get location() {
    return this._location;
  }
  flush() {
    this._itemId = -1;
    this._location = "";
    return true;
  }
  parse(wrapper) {
    return wrapper ? ((this._itemId = wrapper.readInteger()), (this._location = wrapper.readString()), true) : false;
  }
};
