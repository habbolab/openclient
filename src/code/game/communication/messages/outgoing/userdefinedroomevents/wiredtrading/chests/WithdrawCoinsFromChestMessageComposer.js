var WithdrawCoinsFromChestMessageComposer = class {
  static {
    __name(this, "WithdrawCoinsFromChestMessageComposer");
  }
  _data = [];
  constructor(chestId, amount) {
    this._data.push(chestId);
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
