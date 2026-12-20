var TraxSongInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TraxSongInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, TraxSongInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
