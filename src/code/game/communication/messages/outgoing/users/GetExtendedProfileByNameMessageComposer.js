var GetExtendedProfileByNameMessageComposer = class {
  static {
    __name(this, "GetExtendedProfileByNameMessageComposer");
  }
  _data = [];
  constructor(userName) {
    this._data.push(userName);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
