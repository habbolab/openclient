var RoomObjectHeightUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, height) {
    super(t, r);
    this._height = height;
  }
  static {
    __name(this, "RoomObjectHeightUpdateMessage");
  }
  get height() {
    return this._height;
  }
};
