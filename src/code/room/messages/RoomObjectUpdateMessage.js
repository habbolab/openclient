var RoomObjectUpdateMessage = class {
  constructor(loc, dir) {
    this._loc = loc;
    this._dir = dir;
  }
  static {
    __name(this, "RoomObjectUpdateMessage");
  }
  get loc() {
    return this._loc;
  }
  get dir() {
    return this._dir;
  }
};
