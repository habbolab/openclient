var RoomObjectAvatarPlayerValueUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._value = t;
  }
  static {
    __name(this, "RoomObjectAvatarPlayerValueUpdateMessage");
  }
  get value() {
    return this._value;
  }
};
