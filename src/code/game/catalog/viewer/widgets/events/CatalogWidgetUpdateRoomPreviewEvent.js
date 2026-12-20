var CatalogWidgetUpdateRoomPreviewEvent = class extends CatalogWidgetEvent {
  constructor(floorType, wallType, landscapeType, tileSize, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.UPDATE_ROOM_PREVIEW, bubbles, cancelable);
    this._floorType = floorType;
    this._wallType = wallType;
    this._landscapeType = landscapeType;
    this._tileSize = tileSize;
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
