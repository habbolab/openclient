var SelectInitialRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SelectInitialRoomEvent");
  }
  constructor(e) {
    super(e, SelectInitialRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
