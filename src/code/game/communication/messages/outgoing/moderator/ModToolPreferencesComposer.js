var ModToolPreferencesComposer = class {
  static {
    __name(this, "ModToolPreferencesComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
