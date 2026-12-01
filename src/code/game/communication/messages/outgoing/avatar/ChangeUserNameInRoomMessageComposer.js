var ChangeUserNameInRoomMessageComposer = class {
  static {
    __name(this, "ChangeUserNameInRoomMessageComposer");
  }
  _data;
  constructor(e) {
    this._data = [];
    this._data.push(e);
  }
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
