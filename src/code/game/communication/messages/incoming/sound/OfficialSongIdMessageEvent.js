var OfficialSongIdMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfficialSongIdMessageEvent");
  }
  constructor(e) {
    super(e, OfficialSongIdMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
