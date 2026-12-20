var RoomSessionUserBadgesEvent = class RoomSessionUserBadgesEvent extends RoomSessionEvent {
  constructor(roomSession, userId, badges = null, openLandingPage = false, bubbles = false) {
    super(RoomSessionUserBadgesEvent.USER_BADGES, roomSession, openLandingPage, bubbles);
    this._userId = userId;
    this._selectedBadges = (badges ?? []).map((badge, index) =>
      typeof badge == "string" ? new SelectedBadgeData(index + 1, badge, 0, 0) : badge,
    );
  }
  static {
    __name(this, "RoomSessionUserBadgesEvent");
  }
  static USER_BADGES = "RSUBE_BADGES";
  _selectedBadges;
  get userId() {
    return this._userId;
  }
  get selectedBadges() {
    return this._selectedBadges;
  }
  get badges() {
    return this._selectedBadges.map((badge) => badge.badgeCode);
  }
};
