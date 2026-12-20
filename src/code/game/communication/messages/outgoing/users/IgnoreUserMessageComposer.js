var IgnoreUserMessageComposer = class {
  static {
    __name(this, "IgnoreUserMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId);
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
