var GetExtendedProfileMessageComposer = class {
  static {
    __name(this, "GetExtendedProfileMessageComposer");
  }
  _data = [];
  constructor(userId, openProfile = true) {
    this._data.push(userId);
    this._data.push(openProfile);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
