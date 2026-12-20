var RoomObjectAvatarExpressionUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(expressionType = -1) {
    super();
    this._expressionType = expressionType;
  }
  static {
    __name(this, "RoomObjectAvatarExpressionUpdateMessage");
  }
  get expressionType() {
    return this._expressionType;
  }
};
