var FurniListRemoveParser = class {
  static {
    __name(this, "FurniListRemoveParser");
  }
  _itemId = 0;
  parse(e) {
    this._itemId = e.readInteger();
    return true;
  }
  flush() {
    return true;
  }
  get stripId() {
    return this._itemId;
  }
};
