var SetChestNotificationPreferencesMessageComposer = class {
  static {
    __name(this, "SetChestNotificationPreferencesMessageComposer");
  }
  _data = [];
  constructor(chestId, notificationMode, r, a, s, o, d) {
    this._data.push(chestId);
    this._data.push(notificationMode);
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
