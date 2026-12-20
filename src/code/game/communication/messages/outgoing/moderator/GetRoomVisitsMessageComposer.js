var GetRoomVisitsMessageComposer = class {
  static {
    __name(this, "GetRoomVisitsMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId);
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
