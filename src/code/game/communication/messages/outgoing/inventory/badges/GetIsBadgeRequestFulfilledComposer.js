var GetIsBadgeRequestFulfilledComposer = class {
  static {
    __name(this, "GetIsBadgeRequestFulfilledComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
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
