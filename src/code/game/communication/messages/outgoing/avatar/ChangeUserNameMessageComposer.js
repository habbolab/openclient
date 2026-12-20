var ChangeUserNameMessageComposer = class {
  static {
    __name(this, "ChangeUserNameMessageComposer");
  }
  _data;
  constructor(userName) {
    this._data = [];
    this._data.push(userName);
  }
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
