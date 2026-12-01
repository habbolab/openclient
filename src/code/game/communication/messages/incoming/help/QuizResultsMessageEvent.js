var QuizResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuizResultsMessageEvent");
  }
  constructor(e) {
    super(e, QuizResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
