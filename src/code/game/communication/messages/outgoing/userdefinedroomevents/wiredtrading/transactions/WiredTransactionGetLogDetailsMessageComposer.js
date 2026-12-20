var WiredTransactionGetLogDetailsMessageComposer = class {
  static {
    __name(this, "WiredTransactionGetLogDetailsMessageComposer");
  }
  _data = [];
  constructor(transactionId) {
    this._data.push(new Long(transactionId));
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
