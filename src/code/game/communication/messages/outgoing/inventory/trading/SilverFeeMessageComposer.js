var SilverFeeMessageComposer = class {
  static {
    __name(this, "SilverFeeMessageComposer");
  }
  _data = [];
  constructor(increase) {
    this._data.push(increase);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
