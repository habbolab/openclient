var FurniListRemoveParser = class {
  static {
    __name(this, "FurniListRemoveParser");
  }
  _itemId = 0;
  parse(wrapper) {
    this._itemId = wrapper.readInteger();
    return true;
  }
  flush() {
    return true;
  }
  get stripId() {
    return this._itemId;
  }
};
