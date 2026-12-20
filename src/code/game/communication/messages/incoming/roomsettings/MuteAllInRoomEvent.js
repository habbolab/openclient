var MuteAllInRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MuteAllInRoomEvent");
  }
  constructor(callback) {
    super(callback, MuteAllInRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
