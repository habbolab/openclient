var RoomObjectGroupBadgeUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._badgeId = t;
    this._assetName = r;
  }
  static {
    __name(this, "RoomObjectGroupBadgeUpdateMessage");
  }
  static BADGE_LOADED = "ROGBUM_BADGE_LOADED";
  get badgeId() {
    return this._badgeId;
  }
  get assetName() {
    return this._assetName;
  }
};
