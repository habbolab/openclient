var RoomInviteEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInviteEvent");
  }
  constructor(callback) {
    super(callback, RoomInviteMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
