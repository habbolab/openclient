var ExpressionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExpressionMessageEvent");
  }
  constructor(callback) {
    super(callback, ExpressionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
