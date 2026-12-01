var RoomObjectAvatarGuideStatusUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._guideStatus = t;
  }
  static {
    __name(this, "RoomObjectAvatarGuideStatusUpdateMessage");
  }
  get guideStatus() {
    return this._guideStatus;
  }
};
