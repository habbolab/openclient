var ItemDataUpdateMessageParser = class {
  static {
    __name(this, "ItemDataUpdateMessageParser");
  }
  _id = 0;
  _itemData = "";
  get id() {
    return this._id;
  }
  get itemData() {
    return this._itemData;
  }
  flush() {
    this._id = 0;
    this._itemData = "";
    return true;
  }
  parse(e) {
    return e ? ((this._id = Number.parseInt(e.readString(), 10)), (this._itemData = e.readString()), true) : false;
  }
};
