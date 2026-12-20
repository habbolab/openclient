var RoomInviteErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInviteErrorEvent");
  }
  constructor(callback) {
    super(callback, RoomInviteErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
