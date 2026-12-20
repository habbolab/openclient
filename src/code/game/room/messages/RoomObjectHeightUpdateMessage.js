var RoomObjectHeightUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(loc, dir, height) {
    super(loc, dir);
    this._height = height;
  }
  static {
    __name(this, "RoomObjectHeightUpdateMessage");
  }
  get height() {
    return this._height;
  }
};
