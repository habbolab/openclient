var RoomWidgetTrophyDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, color, name, date, message, viewType, c = false, f = false) {
    super(t, c, f);
    this.color = color;
    this.name = name;
    this.date = date;
    this.message = message;
    this.viewType = viewType;
  }
  static {
    __name(this, "RoomWidgetTrophyDataUpdateEvent");
  }
  static UPDATE_TROPHY_DATA = "RWTDUE_TROPHY_DATA";
};
