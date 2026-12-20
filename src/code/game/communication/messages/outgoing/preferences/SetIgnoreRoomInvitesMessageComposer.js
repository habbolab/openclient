var SetIgnoreRoomInvitesMessageComposer = class {
  static {
    __name(this, "SetIgnoreRoomInvitesMessageComposer");
  }
  _array = [];
  constructor(ignoreRoomInvites) {
    this._array.push(ignoreRoomInvites);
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
