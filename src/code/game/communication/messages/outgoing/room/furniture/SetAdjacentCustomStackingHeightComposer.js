var SetAdjacentCustomStackingHeightComposer = class {
  static {
    __name(this, "SetAdjacentCustomStackingHeightComposer");
  }
  _data;
  constructor(e, t) {
    this._data = [e, t];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
