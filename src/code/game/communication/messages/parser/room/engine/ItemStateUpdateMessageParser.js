var ItemStateUpdateMessageParser = class {
  static {
    __name(this, "ItemStateUpdateMessageParser");
  }
  _id = 0;
  _itemData = "";
  _state = 0;
  get id() {
    return this._id;
  }
  get itemData() {
    return this._itemData;
  }
  get state() {
    return this._state;
  }
  flush() {
    this._id = 0;
    this._itemData = "";
    this._state = 0;
    return true;
  }
  parse(e) {
    return e
      ? ((this._id = e.readInteger()),
        (this._itemData = e.readString()),
        (this._state = 0),
        Number.isNaN(Number.parseFloat(this._itemData)) || (this._state = Number.parseInt(this._itemData, 10)),
        true)
      : false;
  }
};
