var RoomUseHabbiconEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomUseHabbiconEvent");
  }
  constructor(callback) {
    super(callback, RoomUseHabbiconMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
