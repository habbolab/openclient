var RoomObjectFurniIconAssetEvent = class extends RoomObjectEvent {
  constructor(t, roomObject, wallItem, typeId, extra, d = false, c = false) {
    super(t, roomObject, d, c);
    this._wallItem = wallItem;
    this._typeId = typeId;
    this._extra = extra;
  }
  static {
    __name(this, "RoomObjectFurniIconAssetEvent");
  }
  static LOAD_FURNI_ICON = "ROFIAE_LOAD_FURNI_ICON";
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
