var GetSecondsUntilMessageComposer = class {
  static {
    __name(this, "GetSecondsUntilMessageComposer");
  }
  _data = [];
  constructor(timeStr) {
    this._data.push(timeStr);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
