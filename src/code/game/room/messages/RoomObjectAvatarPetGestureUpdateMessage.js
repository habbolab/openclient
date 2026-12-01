var RoomObjectAvatarPetGestureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._gesture = t;
  }
  static {
    __name(this, "RoomObjectAvatarPetGestureUpdateMessage");
  }
  get gesture() {
    return this._gesture;
  }
};
