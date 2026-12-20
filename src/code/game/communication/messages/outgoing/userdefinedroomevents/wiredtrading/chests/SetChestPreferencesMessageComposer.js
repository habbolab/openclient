var SetChestPreferencesMessageComposer = class {
  static {
    __name(this, "SetChestPreferencesMessageComposer");
  }
  _data = [];
  constructor(chestId, name, description, a, s, o, d, c, f) {
    this._data.push(chestId);
    this._data.push(name);
    this._data.push(description);
    this._data.push(a);
    this._data.push(s);
    this._data.push(o);
    this._data.push(d);
    this._data.push(c);
    this._data.push(f);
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
