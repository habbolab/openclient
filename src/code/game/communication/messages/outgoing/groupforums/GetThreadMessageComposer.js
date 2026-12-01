var GetThreadMessageComposer = class {
  static {
    __name(this, "GetThreadMessageComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array = [e, t];
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
