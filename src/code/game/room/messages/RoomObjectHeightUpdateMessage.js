var RoomObjectHeightUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a) {
    super(t, r);
    this._height = a;
  }
  static {
    __name(this, "RoomObjectHeightUpdateMessage");
  }
  get height() {
    return this._height;
  }
};
