var SetCustomStackingHeightComposer = class {
  static {
    __name(this, "SetCustomStackingHeightComposer");
  }
  _data;
  constructor(data) {
    this._data = data;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
