var RoomWidgetFurnitureLabelUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s = false, o = false) {
    super(t, s, o);
    this._roomId = r;
    this._furnitureId = a;
    this._roomId |= 0;
    this._furnitureId |= 0;
  }
  static {
    __name(this, "RoomWidgetFurnitureLabelUpdateEvent");
  }
  static FURNITURE_LABEL_UPDATED = "RWFLE_FURNITURE_LABEL_UPDATED";
  static FURNITURE_LABEL_SETTINGS_OPEN = "RWFLE_FURNITURE_LABEL_SETTINGS_OPEN";
  get roomId() {
    return this._roomId;
  }
  get furnitureId() {
    return this._furnitureId;
  }
};
