var WhisperMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WhisperMessageEvent");
  }
  constructor(e) {
    super(e, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
