var ModerateMessageMessageComposer = class {
  static {
    __name(this, "ModerateMessageMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a) {
    this._array = [e, t, r, a];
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
