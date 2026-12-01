var ChangeUserNameMessageComposer = class {
  static {
    __name(this, "ChangeUserNameMessageComposer");
  }
  _data;
  constructor(e) {
    this._data = [];
    this._data.push(e);
  }
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
