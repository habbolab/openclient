var RoomObjectAvatarPostureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(postureType, parameter = "") {
    super();
    this._postureType = postureType;
    this._parameter = parameter;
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
