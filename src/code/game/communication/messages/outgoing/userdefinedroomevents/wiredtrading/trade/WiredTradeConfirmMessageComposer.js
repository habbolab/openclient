var WiredTradeConfirmMessageComposer = class {
  static {
    __name(this, "WiredTradeConfirmMessageComposer");
  }
  _data = [];
  constructor(isFinalConfirmation) {
    this._data.push(isFinalConfirmation);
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
