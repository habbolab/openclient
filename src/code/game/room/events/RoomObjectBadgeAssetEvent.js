var RoomObjectBadgeAssetEvent = class extends RoomObjectEvent {
  constructor(type, roomObject, badgeId, groupBadge = true, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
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
