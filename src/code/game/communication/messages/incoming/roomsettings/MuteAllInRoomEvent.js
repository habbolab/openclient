var MuteAllInRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MuteAllInRoomEvent");
  }
  constructor(e) {
    super(e, MuteAllInRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
