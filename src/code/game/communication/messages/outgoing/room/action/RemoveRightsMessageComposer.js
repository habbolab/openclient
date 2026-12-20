var RemoveRightsMessageComposer = class {
  static {
    __name(this, "RemoveRightsMessageComposer");
  }
  _data = [];
  constructor(userIds) {
    this._data.push(userIds.length);
    for (let userId of userIds) this._data.push(userId);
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
