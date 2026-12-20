var WiredOpenContractMessageComposer = class {
  static {
    __name(this, "WiredOpenContractMessageComposer");
  }
  _data = [];
  constructor(contractId) {
    this._data.push(contractId);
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
