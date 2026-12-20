var ClearMarketplaceOwnHistoryMessageComposer = class {
  static {
    __name(this, "ClearMarketplaceOwnHistoryMessageComposer");
  }
  _array = [];
  constructor(pendingOfferId) {
    this._array.push(pendingOfferId);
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
