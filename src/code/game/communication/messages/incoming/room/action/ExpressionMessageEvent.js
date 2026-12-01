var ExpressionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExpressionMessageEvent");
  }
  constructor(e) {
    super(e, ExpressionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
