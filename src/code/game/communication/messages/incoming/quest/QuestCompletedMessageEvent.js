var QuestCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestCompletedMessageEvent");
  }
  constructor(callback) {
    super(callback, QuestCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
