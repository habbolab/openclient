var RoomWidgetAchievementResolutionTrophyDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(
    type,
    color,
    name,
    date,
    message,
    viewType,
    frameTitle = "",
    headerColor = 0,
    backgroundTheme = -1,
    backgroundColor = 0,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, bubbles, cancelable);
    this.color = color;
    this.name = name;
    this.date = date;
    this.message = message;
    this.viewType = viewType;
    this.frameTitle = frameTitle;
    this.headerColor = headerColor;
    this.backgroundTheme = backgroundTheme;
    this.backgroundColor = backgroundColor;
  }
  static {
    __name(this, "RoomWidgetAchievementResolutionTrophyDataUpdateEvent");
  }
  static UPDATE_TROPHY_DATA = "RWARTDUE_TROPHY_DATA";
};
