var RoomObjectAvatarExpressionUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = -1) {
    super();
    this._expressionType = t;
  }
  static {
    __name(this, "RoomObjectAvatarExpressionUpdateMessage");
  }
  get expressionType() {
    return this._expressionType;
  }
};
