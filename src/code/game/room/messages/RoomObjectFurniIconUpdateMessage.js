var RoomObjectFurniIconUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s) {
    super(null, null);
    this._assetName = t;
    this._wallItem = r;
    this._typeId = a;
    this._extra = s;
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
