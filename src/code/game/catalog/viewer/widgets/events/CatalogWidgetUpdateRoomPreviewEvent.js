var CatalogWidgetUpdateRoomPreviewEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(CatalogWidgetEventEnum.UPDATE_ROOM_PREVIEW, o, d);
    this._floorType = t;
    this._wallType = r;
    this._landscapeType = a;
    this._tileSize = s;
  }
  static {
    __name(this, "CatalogWidgetUpdateRoomPreviewEvent");
  }
  get floorType() {
    return this._floorType;
  }
  get wallType() {
    return this._wallType;
  }
  get landscapeType() {
    return this._landscapeType;
  }
  get tileSize() {
    return this._tileSize;
  }
};
