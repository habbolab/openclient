var RoomObjectAvatarCarryObjectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(itemType, itemName) {
    super();
    this._itemType = itemType;
    this._itemName = itemName;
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
