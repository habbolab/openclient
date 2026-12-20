var RoomObjectFurniIconAssetEvent = class extends RoomObjectEvent {
  constructor(type, roomObject, wallItem, typeId, extra, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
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
