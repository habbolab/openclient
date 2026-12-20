var RoomObjectAvatarGestureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(gesture) {
    super();
    this._gesture = gesture;
  }
  static {
    __name(this, "RoomObjectAvatarGestureUpdateMessage");
  }
  get gesture() {
    return this._gesture;
  }
};
