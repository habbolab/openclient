var GetSelectedBadgesMessageComposer = class {
  static {
    __name(this, "GetSelectedBadgesMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e | 0);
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
