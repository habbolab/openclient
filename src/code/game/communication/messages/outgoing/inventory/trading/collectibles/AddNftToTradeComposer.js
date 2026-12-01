var AddNftToTradeComposer = class {
  static {
    __name(this, "AddNftToTradeComposer");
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
