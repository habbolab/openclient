var GetCurrentTimingCodeMessageComposer = class {
  static {
    __name(this, "GetCurrentTimingCodeMessageComposer");
  }
  _data = [];
  constructor(schedulingStr) {
    this._data.push(schedulingStr);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
