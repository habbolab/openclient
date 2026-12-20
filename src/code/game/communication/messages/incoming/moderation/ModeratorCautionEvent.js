var ModeratorCautionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorCautionEvent");
  }
  constructor(callback) {
    super(callback, ModerationCautionParser);
  }
  getParser() {
    return this._parser;
  }
};
