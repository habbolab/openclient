var RoomObjectAvatarPostureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t, r = "") {
    super();
    this._postureType = t;
    this._parameter = r;
  }
  static {
    __name(this, "RoomObjectAvatarPostureUpdateMessage");
  }
  get postureType() {
    return this._postureType;
  }
  get parameter() {
    return this._parameter;
  }
};
