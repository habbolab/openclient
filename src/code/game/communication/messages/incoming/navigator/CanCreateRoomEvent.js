var CanCreateRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CanCreateRoomEvent");
  }
  constructor(e) {
    super(e, CanCreateRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
