var ModifyCustomFilterResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModifyCustomFilterResultMessageEvent");
  }
  static RESULT_ERROR = 0;
  static RESULT_WORD_ADDED = 1;
  static RESULT_WORD_REMOVED = 3;
  constructor(e) {
    super(e, ModifyCustomFilterResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
