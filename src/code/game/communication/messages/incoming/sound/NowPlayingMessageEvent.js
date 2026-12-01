var NowPlayingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NowPlayingMessageEvent");
  }
  constructor(e) {
    super(e, NowPlayingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
