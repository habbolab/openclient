var RoomObjectItemDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t) {
    super(null, null);
    this._itemData = t;
  }
  static {
    __name(this, "RoomObjectItemDataUpdateMessage");
  }
  get itemData() {
    return this._itemData;
  }
};
