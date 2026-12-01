var QuestionFinishedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionFinishedEvent");
  }
  constructor(e) {
    super(e, QuestionFinishedParser);
  }
  getParser() {
    return this._parser;
  }
};
