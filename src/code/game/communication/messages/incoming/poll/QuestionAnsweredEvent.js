var QuestionAnsweredEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionAnsweredEvent");
  }
  constructor(e) {
    super(e, QuestionAnsweredParser);
  }
  getParser() {
    return this._parser;
  }
};
