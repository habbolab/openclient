var YouAreControllerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreControllerMessageEvent");
  }
  constructor(e) {
    super(e, YouAreControllerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
