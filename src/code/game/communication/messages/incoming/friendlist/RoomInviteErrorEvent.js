var RoomInviteErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInviteErrorEvent");
  }
  constructor(e) {
    super(e, RoomInviteErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
