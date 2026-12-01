var KickMemberMessageComposer = class {
  static {
    __name(this, "KickMemberMessageComposer");
  }
  _data = [];
  constructor(e, t, r = false) {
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
