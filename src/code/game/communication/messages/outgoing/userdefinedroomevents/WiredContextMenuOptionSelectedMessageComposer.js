var WiredContextMenuOptionSelectedMessageComposer = class {
  static {
    __name(this, "WiredContextMenuOptionSelectedMessageComposer");
  }
  _array;
  constructor(e, t, r) {
    this._array = [e, t | 0, r | 0];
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
