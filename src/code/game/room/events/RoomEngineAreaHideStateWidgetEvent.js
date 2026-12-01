var RoomEngineAreaHideStateWidgetEvent = class RoomEngineAreaHideStateWidgetEvent extends RoomEngineToWidgetEvent {
  constructor(t, r, a, s) {
    super(RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE, t, r, a, null, false, false);
    this._isOn = s;
  }
  static {
    __name(this, "RoomEngineAreaHideStateWidgetEvent");
  }
  static UPDATE_STATE_AREA_HIDE = "RETWE_UPDATE_STATE_AREA_HIDE";
  get isOn() {
    return this._isOn;
  }
};
