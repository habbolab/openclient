var RoomWidgetFurnitureLabelUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, roomId, furnitureId, s = false, o = false) {
    super(t, s, o);
    this._roomId = roomId;
    this._furnitureId = furnitureId;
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
