var RoomObjectAvatarUseObjectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(itemType) {
    super();
    this._itemType = itemType;
  }
  static {
    __name(this, "RoomObjectAvatarUseObjectUpdateMessage");
  }
  get itemType() {
    return this._itemType;
  }
};
