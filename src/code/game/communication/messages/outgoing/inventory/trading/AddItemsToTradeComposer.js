var AddItemsToTradeComposer = class {
  static {
    __name(this, "AddItemsToTradeComposer");
  }
  _data = [];
  constructor(itemIds) {
    this._data.push(itemIds.length);
    for (let itemId of itemIds) this._data.push(itemId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
