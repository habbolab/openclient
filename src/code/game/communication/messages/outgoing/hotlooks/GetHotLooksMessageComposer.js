var GetHotLooksMessageComposer = class {
  static {
    __name(this, "GetHotLooksMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(new Byte(e));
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
