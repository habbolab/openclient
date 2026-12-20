var WiredUpdateContractMessageComposer = class {
  static {
    __name(this, "WiredUpdateContractMessageComposer");
  }
  _data = [];
  constructor(data) {
    this._data = data;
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
