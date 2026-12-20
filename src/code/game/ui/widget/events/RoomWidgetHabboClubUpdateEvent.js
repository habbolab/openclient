var RoomWidgetHabboClubUpdateEvent = class RoomWidgetHabboClubUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(daysLeft, periodsLeft, pastPeriods, allowClubDances, clubLevel, d = false, c = false) {
    super(RoomWidgetHabboClubUpdateEvent.HABBO_CLUB, d, c);
    this.daysLeft = daysLeft;
    this.periodsLeft = periodsLeft;
    this.pastPeriods = pastPeriods;
    this.allowClubDances = allowClubDances;
    this.clubLevel = clubLevel;
  }
  static {
    __name(this, "RoomWidgetHabboClubUpdateEvent");
  }
  static HABBO_CLUB = "RWBIUE_HABBO_CLUB";
};
