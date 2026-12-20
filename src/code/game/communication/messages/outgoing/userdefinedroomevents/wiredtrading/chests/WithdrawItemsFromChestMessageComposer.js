var WithdrawItemsFromChestMessageComposer = class {
  static {
    __name(this, "WithdrawItemsFromChestMessageComposer");
  }
  _data = [];
  constructor(chestId, chestItemType, amount) {
    this._data.push(chestId);
    chestItemType.addToComposer(this._data);
    this._data.push(amount);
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
