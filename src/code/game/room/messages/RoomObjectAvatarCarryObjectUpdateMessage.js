var RoomObjectAvatarCarryObjectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t, r) {
    super();
    this._itemType = t;
    this._itemName = r;
  }
  static {
    __name(this, "RoomObjectAvatarCarryObjectUpdateMessage");
  }
  get itemType() {
    return this._itemType;
  }
  get itemName() {
    return this._itemName;
  }
};
