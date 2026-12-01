var BuildersClubPlaceWallItemMessageComposer = class {
  static {
    __name(this, "BuildersClubPlaceWallItemMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s = false) {
    this._data = [e, t, r, a, s];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
