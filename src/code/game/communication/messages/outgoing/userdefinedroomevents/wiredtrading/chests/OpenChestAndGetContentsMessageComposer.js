var OpenChestAndGetContentsMessageComposer = class {
  static {
    __name(this, "OpenChestAndGetContentsMessageComposer");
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
