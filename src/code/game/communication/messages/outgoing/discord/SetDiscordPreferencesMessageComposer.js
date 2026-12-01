var SetDiscordPreferencesMessageComposer = class {
  static {
    __name(this, "SetDiscordPreferencesMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a, s) {
    this._array.push(e);
    this._array.push(t);
    this._array.push(r);
    this._array.push(a);
    this._array.push(s);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
