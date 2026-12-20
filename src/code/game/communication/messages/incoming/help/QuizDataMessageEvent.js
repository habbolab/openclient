var QuizDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuizDataMessageEvent");
  }
  constructor(callback) {
    super(callback, QuizDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
