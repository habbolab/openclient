var RoomUseHabbiconEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomUseHabbiconEvent");
  }
  constructor(e) {
    super(e, RoomUseHabbiconMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
