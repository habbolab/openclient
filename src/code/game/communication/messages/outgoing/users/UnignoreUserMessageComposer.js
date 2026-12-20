var UnignoreUserMessageComposer = class {
  static {
    __name(this, "UnignoreUserMessageComposer");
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
