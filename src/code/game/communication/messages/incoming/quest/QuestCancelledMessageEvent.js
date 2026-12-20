var QuestCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestCancelledMessageEvent");
  }
  constructor(callback) {
    super(callback, QuestCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
