var RoomObjectAvatarHabbiconUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._habbiconId = t;
  }
  static {
    __name(this, "RoomObjectAvatarHabbiconUpdateMessage");
  }
  get habbiconId() {
    return this._habbiconId;
  }
};
