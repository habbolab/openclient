var SaveUserNftWardrobeMessageComposer = class {
  static {
    __name(this, "SaveUserNftWardrobeMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
