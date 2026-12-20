var ChangeUserNameInRoomMessageComposer = class {
  static {
    __name(this, "ChangeUserNameInRoomMessageComposer");
  }
  _data;
  constructor(userName) {
    this._data = [];
    this._data.push(userName);
  }
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
