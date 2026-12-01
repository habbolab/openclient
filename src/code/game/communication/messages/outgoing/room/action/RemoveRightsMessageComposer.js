var RemoveRightsMessageComposer = class {
  static {
    __name(this, "RemoveRightsMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e.length);
    for (let t of e) this._data.push(t);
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
