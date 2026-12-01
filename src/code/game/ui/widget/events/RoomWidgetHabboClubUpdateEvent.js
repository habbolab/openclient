var RoomWidgetHabboClubUpdateEvent = class RoomWidgetHabboClubUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(RoomWidgetHabboClubUpdateEvent.HABBO_CLUB, d, c);
    this.daysLeft = t;
    this.periodsLeft = r;
    this.pastPeriods = a;
    this.allowClubDances = s;
    this.clubLevel = o;
  }
  static {
    __name(this, "RoomWidgetHabboClubUpdateEvent");
  }
  static HABBO_CLUB = "RWBIUE_HABBO_CLUB";
};
