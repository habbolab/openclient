var ItemData = class {
  static {
    __name(this, "ItemData");
  }
  _id;
  _itemData;
  _state;
  constructor(e, itemData) {
    this._id = e;
    this._itemData = itemData;
    let r = Number.parseFloat(this._itemData);
    this._state = Number.isNaN(r) ? 0 : Number.parseInt(this._itemData, 10);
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
