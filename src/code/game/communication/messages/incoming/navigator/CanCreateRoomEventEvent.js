var CanCreateRoomEventEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CanCreateRoomEventEvent");
  }
  constructor(e) {
    super(e, CanCreateRoomEventMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
