var QuestCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestCompletedMessageEvent");
  }
  constructor(e) {
    super(e, QuestCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
