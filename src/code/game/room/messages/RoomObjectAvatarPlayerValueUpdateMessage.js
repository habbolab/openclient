var RoomObjectAvatarPlayerValueUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(value) {
    super();
    this._value = value;
  }
  static {
    __name(this, "RoomObjectAvatarPlayerValueUpdateMessage");
  }
  get value() {
    return this._value;
  }
};
