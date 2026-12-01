var RecycleItemsMessageComposer = class {
  static {
    __name(this, "RecycleItemsMessageComposer");
  }
  _recycledItemsData;
  constructor(e) {
    this._recycledItemsData = [];
    this._recycledItemsData.push(e.length);
    this._recycledItemsData = this._recycledItemsData.concat(e);
  }
  dispose() {}
  getMessageArray() {
    return this._recycledItemsData;
  }
};
