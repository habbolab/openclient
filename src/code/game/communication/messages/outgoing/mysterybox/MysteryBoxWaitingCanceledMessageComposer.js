var MysteryBoxWaitingCanceledMessageComposer = class {
  static {
    __name(this, "MysteryBoxWaitingCanceledMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
