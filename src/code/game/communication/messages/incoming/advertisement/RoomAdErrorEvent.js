var RoomAdErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomAdErrorEvent");
  }
  constructor(callback) {
    super(callback, RoomAdErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
