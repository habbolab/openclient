var MysteryBoxWaitingCanceledMessageComposer = class {
  static {
    __name(this, "MysteryBoxWaitingCanceledMessageComposer");
  }
  _array = [];
  constructor(ownerId) {
    this._array.push(ownerId);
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
