var YouAreSpectatorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreSpectatorMessageEvent");
  }
  constructor(e) {
    super(e, YouAreSpectatorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
