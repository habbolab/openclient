var UpdateGuildBadgeMessageComposer = class {
  static {
    __name(this, "UpdateGuildBadgeMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length);
    for (let r = 0; r < t.length; r++) this._data.push(t[r] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
