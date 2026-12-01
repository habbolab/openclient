var ModeratorCautionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorCautionEvent");
  }
  constructor(e) {
    super(e, ModerationCautionParser);
  }
  getParser() {
    return this._parser;
  }
};
