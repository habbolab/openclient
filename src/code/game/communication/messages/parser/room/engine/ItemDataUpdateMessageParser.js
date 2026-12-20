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
  parse(wrapper) {
    return wrapper
      ? ((this._id = Number.parseInt(wrapper.readString(), 10)), (this._itemData = wrapper.readString()), true)
      : false;
  }
};
