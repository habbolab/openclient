var QuestMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestMessageEvent");
  }
  constructor(e) {
    super(e, QuestMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
