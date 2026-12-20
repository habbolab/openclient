var UpdateGuildBadgeMessageComposer = class {
  static {
    __name(this, "UpdateGuildBadgeMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length);
    for (let i = 0; i < t.length; i++) this._data.push(t[i] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
