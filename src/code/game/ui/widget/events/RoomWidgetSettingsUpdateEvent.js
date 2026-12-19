var RoomWidgetSettingsUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(t, d, c);
    this.traxVolume = r;
    this.furniVolume = a;
    this.uiVolume = s;
    this._r9d1c425126fae4 = o;
  }
  static {
    __name(this, "RoomWidgetSettingsUpdateEvent");
  }
  static SETTINGS = "RWSUE_SETTINGS";
};
