var WiredUpdateContractMessageComposer = class {
  static {
    __name(this, "WiredUpdateContractMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data = e;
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
