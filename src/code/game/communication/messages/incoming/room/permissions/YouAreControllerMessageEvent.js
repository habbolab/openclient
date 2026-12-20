var YouAreControllerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreControllerMessageEvent");
  }
  constructor(callback) {
    super(callback, YouAreControllerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
