var GetSelectedBadgesMessageComposer = class {
  static {
    __name(this, "GetSelectedBadgesMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId | 0);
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
