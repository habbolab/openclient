var QuizResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuizResultsMessageEvent");
  }
  constructor(callback) {
    super(callback, QuizResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
