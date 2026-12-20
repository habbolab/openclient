var OfficialSongIdMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfficialSongIdMessageEvent");
  }
  constructor(callback) {
    super(callback, OfficialSongIdMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
