var CarryObjectMessageParser = class {
  static {
    __name(this, "CarryObjectMessageParser");
  }
  _userId = 0;
  _itemType = 0;
  get userId() {
    return this._userId;
  }
  get itemType() {
    return this._itemType;
  }
  flush() {
    this._userId = 0;
    this._itemType = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._userId = e.readInteger()), (this._itemType = e.readInteger()), true) : false;
  }
};
