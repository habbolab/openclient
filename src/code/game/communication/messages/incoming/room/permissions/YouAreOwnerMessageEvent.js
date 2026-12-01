var YouAreOwnerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YouAreOwnerMessageEvent");
  }
  constructor(e) {
    super(e, YouAreOwnerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
