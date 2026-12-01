var RoomWidgetStickieDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(t, c, f);
    this.objectId = r;
    this.objectType = a;
    this.text = s;
    this.colorHex = o;
    this.controller = d;
  }
  static {
    __name(this, "RoomWidgetStickieDataUpdateEvent");
  }
  static UPDATE_STICKIE_DATA = "RWSDUE_STICKIE_DATA";
};
