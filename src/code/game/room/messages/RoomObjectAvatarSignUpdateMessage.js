var RoomObjectAvatarSignUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._signType = t;
  }
  static {
    __name(this, "RoomObjectAvatarSignUpdateMessage");
  }
  get signType() {
    return this._signType;
  }
};
