var PlayListSongAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlayListSongAddedMessageEvent");
  }
  constructor(e) {
    super(e, PlayListSongAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
