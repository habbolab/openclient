var YouAreOwnerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreOwnerMessageEvent");
  }
  constructor(callback) {
    super(callback, YouAreOwnerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
