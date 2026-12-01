var RoomWidgetSettingsUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(t, o, d);
    this.traxVolume = r;
    this.furniVolume = a;
    this.uiVolume = s;
  }
  static {
    __name(this, "RoomWidgetSettingsUpdateEvent");
  }
  static SETTINGS = "RWSUE_SETTINGS";
};
