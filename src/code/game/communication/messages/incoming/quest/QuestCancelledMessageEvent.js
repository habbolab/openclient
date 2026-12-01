var QuestCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestCancelledMessageEvent");
  }
  constructor(e) {
    super(e, QuestCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
