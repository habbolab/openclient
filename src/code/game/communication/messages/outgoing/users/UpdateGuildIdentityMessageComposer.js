var UpdateGuildIdentityMessageComposer = class {
  static {
    __name(this, "UpdateGuildIdentityMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
