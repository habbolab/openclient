var QuizDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuizDataMessageEvent");
  }
  constructor(e) {
    super(e, QuizDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
