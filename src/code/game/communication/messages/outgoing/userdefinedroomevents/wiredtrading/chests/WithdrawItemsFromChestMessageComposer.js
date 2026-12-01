var WithdrawItemsFromChestMessageComposer = class {
  static {
    __name(this, "WithdrawItemsFromChestMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    t.addToComposer(this._data);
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
