var GetModeratorUserInfoMessageComposer = class {
  static {
    __name(this, "GetModeratorUserInfoMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId);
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
