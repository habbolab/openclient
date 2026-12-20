var GetFlatControllersMessageComposer = class {
  static {
    __name(this, "GetFlatControllersMessageComposer");
  }
  _array = [];
  constructor(roomId) {
    this._array.push(roomId);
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
