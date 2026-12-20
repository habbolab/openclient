var UpgradeChestMessageComposer = class {
  static {
    __name(this, "UpgradeChestMessageComposer");
  }
  _data = [];
  constructor(chestId, t) {
    this._data.push(chestId);
    this._data.push(t);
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
