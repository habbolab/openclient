var SaveUserNftWardrobeMessageComposer = class {
  static {
    __name(this, "SaveUserNftWardrobeMessageComposer");
  }
  _array = [];
  constructor(outfitId) {
    this._array.push(outfitId);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = [];
  }
  get disposed() {
    return false;
  }
};
