var RoomWidgetTrophyDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, color, name, date, message, viewType, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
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
