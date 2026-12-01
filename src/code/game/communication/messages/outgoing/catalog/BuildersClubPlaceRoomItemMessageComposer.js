var BuildersClubPlaceRoomItemMessageComposer = class {
  static {
    __name(this, "BuildersClubPlaceRoomItemMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o, d = false) {
    this._data = [e, t, r, a | 0, s | 0, o | 0, d];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
