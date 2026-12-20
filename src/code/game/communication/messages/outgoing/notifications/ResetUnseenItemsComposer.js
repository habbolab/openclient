var ResetUnseenItemsComposer = class {
  static {
    __name(this, "ResetUnseenItemsComposer");
  }
  _array = [];
  constructor(category) {
    this._array.push(category);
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
