var RoomLayout = class {
  constructor(level, tileSize, name) {
    this._level = level;
    this._tileSize = tileSize;
    this._name = name;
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
  set view(view) {
    this._view = view;
  }
};
