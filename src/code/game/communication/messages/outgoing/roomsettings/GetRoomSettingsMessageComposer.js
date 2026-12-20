var GetRoomSettingsMessageComposer = class {
  static {
    __name(this, "GetRoomSettingsMessageComposer");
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
