var RoomObjectAvatarUseObjectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._itemType = t;
  }
  static {
    __name(this, "RoomObjectAvatarUseObjectUpdateMessage");
  }
  get itemType() {
    return this._itemType;
  }
};
