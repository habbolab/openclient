var QuestMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestMessageEvent");
  }
  constructor(callback) {
    super(callback, QuestMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
