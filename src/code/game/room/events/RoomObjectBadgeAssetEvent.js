var RoomObjectBadgeAssetEvent = class extends RoomObjectEvent {
  constructor(t, r, a, s = true, o = false, d = false) {
    super(t, r, o, d);
    this._badgeId = a;
    this._groupBadge = s;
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
