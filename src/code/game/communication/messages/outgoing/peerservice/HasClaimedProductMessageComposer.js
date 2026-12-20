var HasClaimedProductMessageComposer = class {
  static {
    __name(this, "HasClaimedProductMessageComposer");
  }
  _array;
  constructor(claimId) {
    this._array = [];
    this._array.push(claimId);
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
