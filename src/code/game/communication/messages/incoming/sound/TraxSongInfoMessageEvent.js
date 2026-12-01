var TraxSongInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TraxSongInfoMessageEvent");
  }
  constructor(e) {
    super(e, TraxSongInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
