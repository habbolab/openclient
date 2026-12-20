var GetIsBadgeRequestFulfilledComposer = class {
  static {
    __name(this, "GetIsBadgeRequestFulfilledComposer");
  }
  _data = [];
  constructor(requestCode) {
    this._data.push(requestCode);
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
