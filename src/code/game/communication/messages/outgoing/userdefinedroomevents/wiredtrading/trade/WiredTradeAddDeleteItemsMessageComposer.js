var WiredTradeAddDeleteItemsMessageComposer = class {
  static {
    __name(this, "WiredTradeAddDeleteItemsMessageComposer");
  }
  _data = [];
  constructor(isDelete, itemIds) {
    this._data.push(isDelete);
    this._data.push(itemIds.length);
    for (let itemId of itemIds) this._data.push(itemId);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
