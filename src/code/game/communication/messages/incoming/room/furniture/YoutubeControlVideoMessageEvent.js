var YoutubeControlVideoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeControlVideoMessageEvent");
  }
  constructor(e) {
    super(e, YoutubeControlVideoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
