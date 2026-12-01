var ReputationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ReputationMessageEvent");
  }
  constructor(e) {
    super(e, ReputationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
