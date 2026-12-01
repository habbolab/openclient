var SetChestNotificationPreferencesMessageComposer = class {
  static {
    __name(this, "SetChestNotificationPreferencesMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o, d) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    this._data.push(o);
    this._data.push(d);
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
