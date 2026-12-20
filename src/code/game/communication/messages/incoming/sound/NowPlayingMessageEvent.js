var NowPlayingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NowPlayingMessageEvent");
  }
  constructor(callback) {
    super(callback, NowPlayingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
