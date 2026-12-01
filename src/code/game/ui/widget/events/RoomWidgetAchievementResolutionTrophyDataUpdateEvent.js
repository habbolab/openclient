var RoomWidgetAchievementResolutionTrophyDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c = "", f = 0, l = -1, b = 0, _ = false, u = false) {
    super(t, _, u);
    this.color = r;
    this.name = a;
    this.date = s;
    this.message = o;
    this.viewType = d;
    this.frameTitle = c;
    this.headerColor = f;
    this.backgroundTheme = l;
    this.backgroundColor = b;
  }
  static {
    __name(this, "RoomWidgetAchievementResolutionTrophyDataUpdateEvent");
  }
  static UPDATE_TROPHY_DATA = "RWARTDUE_TROPHY_DATA";
};
