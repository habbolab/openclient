var RoomObjectAvatarGuideStatusUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(guideStatus) {
    super();
    this._guideStatus = guideStatus;
  }
  static {
    __name(this, "RoomObjectAvatarGuideStatusUpdateMessage");
  }
  get guideStatus() {
    return this._guideStatus;
  }
};
