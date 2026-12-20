var ClaimProductMessageComposer = class {
  static {
    __name(this, "ClaimProductMessageComposer");
  }
  _array;
  constructor(claimId, adoptionType = -1) {
    adoptionType |= 0;
    this._array = [];
    this._array.push(claimId);
    if (adoptionType !== -1) {
      this._array.push(adoptionType);
    }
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
