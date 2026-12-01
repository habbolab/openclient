var RoomObjectUpdateMessage = class {
  constructor(e, t) {
    this._loc = e;
    this._dir = t;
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
