var ScrGetUserInfoMessageComposer = class {
  static {
    __name(this, "ScrGetUserInfoMessageComposer");
  }
  _data = [];
  constructor(productType) {
    this._data.push(productType);
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
