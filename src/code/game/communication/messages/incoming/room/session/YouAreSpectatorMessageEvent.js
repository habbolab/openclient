var YouAreSpectatorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreSpectatorMessageEvent");
  }
  constructor(callback) {
    super(callback, YouAreSpectatorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
