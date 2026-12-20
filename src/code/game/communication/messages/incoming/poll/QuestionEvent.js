var QuestionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestionEvent");
  }
  constructor(callback) {
    super(callback, QuestionParser);
  }
  getParser() {
    return this._parser;
  }
};
