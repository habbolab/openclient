var SetIgnoreRoomInvitesMessageComposer = class {
  static {
    __name(this, "SetIgnoreRoomInvitesMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
