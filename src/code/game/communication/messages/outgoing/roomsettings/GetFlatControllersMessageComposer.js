var GetFlatControllersMessageComposer = class {
  static {
    __name(this, "GetFlatControllersMessageComposer");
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
