var RemoveAllRightsMessageComposer = class {
  static {
    __name(this, "RemoveAllRightsMessageComposer");
  }
  _data = [];
  constructor(flatId) {
    this._data.push(flatId);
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
