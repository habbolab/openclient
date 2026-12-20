var RoomSessionUserBadgesEvent = class RoomSessionUserBadgesEvent extends RoomSessionEvent {
  constructor(roomSession, userId, a = null, s = false, o = false) {
    super(RoomSessionUserBadgesEvent.USER_BADGES, roomSession, s, o);
    this._userId = userId;
    this._selectedBadges = (a ?? []).map((d, c) => (typeof d == "string" ? new SelectedBadgeData(c + 1, d, 0, 0) : d));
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
    return this._selectedBadges.map((t) => t.badgeCode);
  }
};
