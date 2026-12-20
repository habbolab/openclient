var YoutubeDisplayVideoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeDisplayVideoMessageEvent");
  }
  constructor(callback) {
    super(callback, YoutubeDisplayVideoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
