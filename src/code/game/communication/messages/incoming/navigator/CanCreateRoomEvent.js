var CanCreateRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CanCreateRoomEvent");
  }
  constructor(callback) {
    super(callback, CanCreateRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
