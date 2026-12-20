var WiredUiInputMessageComposer = class {
  static {
    __name(this, "WiredUiInputMessageComposer");
  }
  _array;
  constructor(furniId, requestId, input, value) {
    this._array = [furniId | 0, requestId | 0, input, value];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
