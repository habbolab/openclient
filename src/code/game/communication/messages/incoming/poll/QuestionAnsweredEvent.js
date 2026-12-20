var QuestionAnsweredEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionAnsweredEvent");
  }
  constructor(callback) {
    super(callback, QuestionAnsweredParser);
  }
  getParser() {
    return this._parser;
  }
};
