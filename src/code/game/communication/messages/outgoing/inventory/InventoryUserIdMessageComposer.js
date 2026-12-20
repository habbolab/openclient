var InventoryUserIdMessageComposer = class {
  static {
    __name(this, "InventoryUserIdMessageComposer");
  }
  _userId = Number.NaN;
  constructor(userId) {}
  getMessageArray() {
    return [this._userId];
  }
  dispose() {
    this._userId = Number.NaN;
  }
};
