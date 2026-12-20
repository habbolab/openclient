var ItemData = class {
  static {
    __name(this, "ItemData");
  }
  _id;
  _itemData;
  _state;
  constructor(id, itemData) {
    this._id = id;
    this._itemData = itemData;
    let parsedValue = Number.parseFloat(this._itemData);
    this._state = Number.isNaN(parsedValue) ? 0 : Number.parseInt(this._itemData, 10);
  }
  get id() {
    return this._id;
  }
  get itemData() {
    return this._itemData;
  }
  get state() {
    return this._state;
  }
};
