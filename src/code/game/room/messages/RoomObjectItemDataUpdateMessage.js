var RoomObjectItemDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(itemData) {
    super(null, null);
    this._itemData = itemData;
  }
  static {
    __name(this, "RoomObjectItemDataUpdateMessage");
  }
  get itemData() {
    return this._itemData;
  }
};
