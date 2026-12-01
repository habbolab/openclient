var RoomObjectAvatarGestureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._gesture = t;
  }
  static {
    __name(this, "RoomObjectAvatarGestureUpdateMessage");
  }
  get gesture() {
    return this._gesture;
  }
};
