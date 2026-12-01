var RoomInviteEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInviteEvent");
  }
  constructor(e) {
    super(e, RoomInviteMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
