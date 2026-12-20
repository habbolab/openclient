var SetRoomCameraPreferencesMessageComposer = class {
  static {
    __name(this, "SetRoomCameraPreferencesMessageComposer");
  }
  _array = [];
  constructor(roomCameraPreference) {
    this._array.push(roomCameraPreference);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
