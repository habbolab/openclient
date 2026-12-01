var SynchronizeSharedAddonsMessageComposer = class {
  static {
    __name(this, "SynchronizeSharedAddonsMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [e | 0];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
