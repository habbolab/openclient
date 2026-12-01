var YoutubeDisplayVideoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeDisplayVideoMessageEvent");
  }
  constructor(e) {
    super(e, YoutubeDisplayVideoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
