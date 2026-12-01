var WiredTradeAddDeleteItemsMessageComposer = class {
  static {
    __name(this, "WiredTradeAddDeleteItemsMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length);
    for (let r of t) this._data.push(r);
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
