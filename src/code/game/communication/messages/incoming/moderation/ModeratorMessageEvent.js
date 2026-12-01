var ModeratorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorMessageEvent");
  }
  constructor(e) {
    super(e, ModeratorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
