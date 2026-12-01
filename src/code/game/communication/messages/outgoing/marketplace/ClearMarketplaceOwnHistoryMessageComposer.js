var ClearMarketplaceOwnHistoryMessageComposer = class {
  static {
    __name(this, "ClearMarketplaceOwnHistoryMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
