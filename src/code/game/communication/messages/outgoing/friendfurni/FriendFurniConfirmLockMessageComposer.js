var FriendFurniConfirmLockMessageComposer = class {
  static {
    __name(this, "FriendFurniConfirmLockMessageComposer");
  }
  _array = [];
  constructor(stuffId, confirmed) {
    this._array.push(stuffId);
    this._array.push(confirmed);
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
