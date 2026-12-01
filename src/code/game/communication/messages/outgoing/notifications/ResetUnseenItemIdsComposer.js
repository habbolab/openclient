var ResetUnseenItemIdsComposer = class {
  static {
    __name(this, "ResetUnseenItemIdsComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array.push(e);
    this._array.push(t.length);
    this._array = this._array.concat(t);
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
