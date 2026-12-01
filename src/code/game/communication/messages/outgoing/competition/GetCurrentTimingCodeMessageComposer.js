var GetCurrentTimingCodeMessageComposer = class {
  static {
    __name(this, "GetCurrentTimingCodeMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
