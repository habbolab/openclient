var QuestionFinishedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionFinishedEvent");
  }
  constructor(callback) {
    super(callback, QuestionFinishedParser);
  }
  getParser() {
    return this._parser;
  }
};
