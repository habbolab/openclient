var GetHotLooksMessageComposer = class {
  static {
    __name(this, "GetHotLooksMessageComposer");
  }
  _array = [];
  constructor(maximumHotLooks) {
    this._array.push(new Byte(maximumHotLooks));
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
