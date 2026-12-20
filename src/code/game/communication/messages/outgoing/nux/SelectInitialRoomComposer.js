var SelectInitialRoomComposer = class {
  static {
    __name(this, "SelectInitialRoomComposer");
  }
  _data;
  constructor(roomType) {
    this._data = [];
    this._data.push(roomType);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
