var ModerateRoomMessageComposer = class {
  static {
    __name(this, "ModerateRoomMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t ? 1 : 0);
    this._data.push(r ? 1 : 0);
    this._data.push(a ? 1 : 0);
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
