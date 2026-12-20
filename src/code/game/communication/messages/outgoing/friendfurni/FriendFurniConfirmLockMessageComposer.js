var FriendFurniConfirmLockMessageComposer = class {
  static {
    __name(this, "FriendFurniConfirmLockMessageComposer");
  }
  _array = [];
  constructor(stuffId, t) {
    this._array.push(stuffId);
    this._array.push(t);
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
