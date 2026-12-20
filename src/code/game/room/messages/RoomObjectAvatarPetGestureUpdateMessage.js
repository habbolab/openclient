var RoomObjectAvatarPetGestureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(gesture) {
    super();
    this._gesture = gesture;
  }
  static {
    __name(this, "RoomObjectAvatarPetGestureUpdateMessage");
  }
  get gesture() {
    return this._gesture;
  }
};
