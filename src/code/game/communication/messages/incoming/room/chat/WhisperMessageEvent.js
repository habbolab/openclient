var WhisperMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WhisperMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
