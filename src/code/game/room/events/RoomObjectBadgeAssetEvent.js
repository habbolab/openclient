var RoomObjectBadgeAssetEvent = class extends RoomObjectEvent {
  constructor(t, roomObject, badgeId, groupBadge = true, o = false, d = false) {
    super(t, roomObject, o, d);
    this._badgeId = badgeId;
    this._groupBadge = groupBadge;
  }
  static {
    __name(this, "RoomObjectBadgeAssetEvent");
  }
  static LOAD_BADGE = "ROGBE_LOAD_BADGE";
  get badgeId() {
    return this._badgeId;
  }
  get groupBadge() {
    return this._groupBadge;
  }
};
