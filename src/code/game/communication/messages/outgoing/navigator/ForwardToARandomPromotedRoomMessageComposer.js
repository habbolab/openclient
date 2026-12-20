var ForwardToARandomPromotedRoomMessageComposer = class {
  static {
    __name(this, "ForwardToARandomPromotedRoomMessageComposer");
  }
  _data = [];
  constructor(roomCategory) {
    this._data.push(roomCategory);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
