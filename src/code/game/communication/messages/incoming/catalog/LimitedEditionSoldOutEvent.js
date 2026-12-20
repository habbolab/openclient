var LimitedEditionSoldOutEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LimitedEditionSoldOutEvent");
  }
  constructor(callback) {
    super(callback, LimitedEditionSoldOutParser);
  }
  getParser() {
    return this._parser;
  }
};
