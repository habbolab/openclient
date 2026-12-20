var YouArePlayingGameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouArePlayingGameMessageEvent");
  }
  constructor(callback) {
    super(callback, YouArePlayingGameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
