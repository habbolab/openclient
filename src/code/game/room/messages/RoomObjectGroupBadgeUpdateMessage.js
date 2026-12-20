var RoomObjectGroupBadgeUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(badgeId, assetName) {
    super(null, null);
    this._badgeId = badgeId;
    this._assetName = assetName;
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
