var RoomAdErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomAdErrorEvent");
  }
  constructor(e) {
    super(e, RoomAdErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
