var AddItemsToTradeComposer = class {
  static {
    __name(this, "AddItemsToTradeComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e.length);
    for (let t of e) this._data.push(t);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
