var GetExtendedProfileMessageComposer = class {
  static {
    __name(this, "GetExtendedProfileMessageComposer");
  }
  _data = [];
  constructor(e, t = true) {
    this._data.push(e);
    this._data.push(t);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
