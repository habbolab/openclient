var RecycleItemsMessageComposer = class {
  static {
    __name(this, "RecycleItemsMessageComposer");
  }
  _recycledItemsData;
  constructor(itemIds) {
    this._recycledItemsData = [];
    this._recycledItemsData.push(itemIds.length);
    this._recycledItemsData = this._recycledItemsData.concat(itemIds);
  }
  dispose() {}
  getMessageArray() {
    return this._recycledItemsData;
  }
};
