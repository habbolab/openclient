var YouAreNotControllerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreNotControllerMessageEvent");
  }
  constructor(callback) {
    super(callback, YouAreNotControllerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
