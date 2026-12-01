var QuestionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionEvent");
  }
  constructor(e) {
    super(e, QuestionParser);
  }
  getParser() {
    return this._parser;
  }
};
