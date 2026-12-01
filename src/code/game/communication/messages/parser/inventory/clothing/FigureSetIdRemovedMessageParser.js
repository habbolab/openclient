var FigureSetIdRemovedMessageParser = class {
  static {
    __name(this, "FigureSetIdRemovedMessageParser");
  }
  _itemId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._itemId = e.readInteger();
    return true;
  }
  get itemId() {
    return this._itemId;
  }
};
