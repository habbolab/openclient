var UpdateThreadMessageComposer = class {
  static {
    __name(this, "UpdateThreadMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a) {
    this._array = [e, t, a, r];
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
  unwatch(e) {}
};
