var CheckUserNameMessageComposer = class {
  static {
    __name(this, "CheckUserNameMessageComposer");
  }
  _data;
  constructor(userName, forNameChange = false) {
    this._data = [userName];
    if (forNameChange) {
      this._data.push(true);
    }
  }
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
