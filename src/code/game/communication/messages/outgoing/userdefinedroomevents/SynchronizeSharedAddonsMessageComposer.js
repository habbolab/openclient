var SynchronizeSharedAddonsMessageComposer = class {
  static {
    __name(this, "SynchronizeSharedAddonsMessageComposer");
  }
  _array;
  constructor(wiredId) {
    this._array = [wiredId | 0];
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
