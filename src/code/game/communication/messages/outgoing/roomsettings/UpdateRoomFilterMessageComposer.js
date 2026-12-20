var UpdateRoomFilterMessageComposer = class {
  static {
    __name(this, "UpdateRoomFilterMessageComposer");
  }
  static ADD_BAD_WORD = true;
  static REMOVE_BAD_WORD = false;
  _array = [];
  constructor(roomId, addBadWord, badWord) {
    this._array.push(roomId);
    this._array.push(addBadWord);
    this._array.push(badWord);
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
