var YouAreNotSpectatorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreNotSpectatorMessageEvent");
  }
  constructor(e) {
    super(e, YouAreNotSpectatorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
