var PlayListSongAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlayListSongAddedMessageEvent");
  }
  constructor(callback) {
    super(callback, PlayListSongAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
