var YoutubeControlVideoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeControlVideoMessageEvent");
  }
  constructor(callback) {
    super(callback, YoutubeControlVideoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
