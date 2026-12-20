var WithdrawAllFromChestMessageComposer = class {
  static {
    __name(this, "WithdrawAllFromChestMessageComposer");
  }
  _data = [];
  constructor(chestId) {
    this._data.push(chestId);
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
