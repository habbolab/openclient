var RoomObjectAvatarSignUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(signType) {
    super();
    this._signType = signType;
  }
  static {
    __name(this, "RoomObjectAvatarSignUpdateMessage");
  }
  get signType() {
    return this._signType;
  }
};
