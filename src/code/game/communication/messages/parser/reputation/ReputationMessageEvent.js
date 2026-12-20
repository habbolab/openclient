var ReputationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ReputationMessageEvent");
  }
  constructor(callback) {
    super(callback, ReputationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
