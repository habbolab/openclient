var RoomWidgetTrophyDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(t, c, f);
    this.color = r;
    this.name = a;
    this.date = s;
    this.message = o;
    this.viewType = d;
  }
  static {
    __name(this, "RoomWidgetTrophyDataUpdateEvent");
  }
  static UPDATE_TROPHY_DATA = "RWTDUE_TROPHY_DATA";
};
