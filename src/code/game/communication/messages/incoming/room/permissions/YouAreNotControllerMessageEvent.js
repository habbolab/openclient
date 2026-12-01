var YouAreNotControllerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreNotControllerMessageEvent");
  }
  constructor(e) {
    super(e, YouAreNotControllerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
