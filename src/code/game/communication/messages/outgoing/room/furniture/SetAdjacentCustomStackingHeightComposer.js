var SetAdjacentCustomStackingHeightComposer = class {
  static {
    __name(this, "SetAdjacentCustomStackingHeightComposer");
  }
  _data;
  constructor(furniId, t) {
    this._data = [furniId, t];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
