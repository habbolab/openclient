var YouArePlayingGameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouArePlayingGameMessageEvent");
  }
  constructor(e) {
    super(e, YouArePlayingGameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
