var ModerateThreadMessageComposer = class {
  static {
    __name(this, "ModerateThreadMessageComposer");
  }
  _array = [];
  constructor(e, t, r) {
    this._array = [e, t, r];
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
