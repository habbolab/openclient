var SelectInitialRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SelectInitialRoomEvent");
  }
  constructor(callback) {
    super(callback, SelectInitialRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
