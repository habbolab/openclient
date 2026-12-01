var LimitedEditionSoldOutEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LimitedEditionSoldOutEvent");
  }
  constructor(e) {
    super(e, LimitedEditionSoldOutParser);
  }
  getParser() {
    return this._parser;
  }
};
