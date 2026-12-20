var WithdrawItemsFromChestMessageComposer = class {
  static {
    __name(this, "WithdrawItemsFromChestMessageComposer");
  }
  _data = [];
  constructor(e, chestItemType, r) {
    this._data.push(e);
    chestItemType.addToComposer(this._data);
    this._data.push(r);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
