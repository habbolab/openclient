var CanCreateRoomEventEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CanCreateRoomEventEvent");
  }
  constructor(callback) {
    super(callback, CanCreateRoomEventMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
