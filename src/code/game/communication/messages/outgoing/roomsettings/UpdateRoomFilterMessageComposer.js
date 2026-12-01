var UpdateRoomFilterMessageComposer = class {
  static {
    __name(this, "UpdateRoomFilterMessageComposer");
  }
  static ADD_BAD_WORD = true;
  static REMOVE_BAD_WORD = false;
  _array = [];
  constructor(e, t, r) {
    this._array.push(e);
    this._array.push(t);
    this._array.push(r);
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
