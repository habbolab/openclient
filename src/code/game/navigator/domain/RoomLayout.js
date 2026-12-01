var RoomLayout = class {
  constructor(e, t, r) {
    this._level = e;
    this._tileSize = t;
    this._name = r;
  }
  static {
    __name(this, "RoomLayout");
  }
  _view = null;
  get requiredClubLevel() {
    return this._level;
  }
  get tileSize() {
    return this._tileSize;
  }
  get name() {
    return this._name;
  }
  get view() {
    return this._view;
  }
  set view(e) {
    this._view = e;
  }
};
