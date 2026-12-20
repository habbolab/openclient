var RoomEngineAreaHideStateWidgetEvent = class RoomEngineAreaHideStateWidgetEvent extends RoomEngineToWidgetEvent {
  constructor(roomId, objectId, category, isOn) {
    super(RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE, roomId, objectId, category, null, false, false);
    this._isOn = isOn;
  }
  static {
    __name(this, "RoomEngineAreaHideStateWidgetEvent");
  }
  static UPDATE_STATE_AREA_HIDE = "RETWE_UPDATE_STATE_AREA_HIDE";
  get isOn() {
    return this._isOn;
  }
};
