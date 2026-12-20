var RoomObjectFurniIconUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(assetName, wallItem, typeId, extra) {
    super(null, null);
    this._assetName = assetName;
    this._wallItem = wallItem;
    this._typeId = typeId;
    this._extra = extra;
  }
  static {
    __name(this, "RoomObjectFurniIconUpdateMessage");
  }
  static BADGE_LOADED = "ROFIUM_FURNI_ICON_LOADED";
  get assetName() {
    return this._assetName;
  }
  get wallItem() {
    return this._wallItem;
  }
  get typeId() {
    return this._typeId;
  }
  get extra() {
    return this._extra;
  }
};
