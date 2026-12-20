var RoomObjectAvatarHabbiconUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(habbiconId) {
    super();
    this._habbiconId = habbiconId;
  }
  static {
    __name(this, "RoomObjectAvatarHabbiconUpdateMessage");
  }
  get habbiconId() {
    return this._habbiconId;
  }
};
