var SetAdjacentCustomStackingHeightComposer = class {
  static {
    __name(this, "SetAdjacentCustomStackingHeightComposer");
  }
  _data;
  constructor(furniId, moveDown) {
    this._data = [furniId, moveDown];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
