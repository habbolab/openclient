var WiredTransactionGetLogDetailsMessageComposer = class {
  static {
    __name(this, "WiredTransactionGetLogDetailsMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(new Long(e));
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
