var YouAreNotSpectatorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreNotSpectatorMessageEvent");
  }
  constructor(callback) {
    super(callback, YouAreNotSpectatorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
