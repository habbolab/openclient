var CancelEventMessageComposer = class {
  static {
    __name(this, "CancelEventMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
