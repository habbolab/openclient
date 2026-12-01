var GetSelectedNftWardrobeOutfitMessageComposer = class {
  static {
    __name(this, "GetSelectedNftWardrobeOutfitMessageComposer");
  }
  _array = [];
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
