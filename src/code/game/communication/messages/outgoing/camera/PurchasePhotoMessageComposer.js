var PurchasePhotoMessageComposer = class {
  static {
    __name(this, "PurchasePhotoMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
