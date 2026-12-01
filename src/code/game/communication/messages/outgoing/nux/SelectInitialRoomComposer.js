var SelectInitialRoomComposer = class {
  static {
    __name(this, "SelectInitialRoomComposer");
  }
  _data;
  constructor(e) {
    this._data = [];
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
