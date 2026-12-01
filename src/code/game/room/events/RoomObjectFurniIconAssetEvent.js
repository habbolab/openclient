var RoomObjectFurniIconAssetEvent = class extends RoomObjectEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(t, r, d, c);
    this._wallItem = a;
    this._typeId = s;
    this._extra = o;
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
