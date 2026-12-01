var ModeratorActionResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorActionResultMessageEvent");
  }
  constructor(e) {
    super(e, ModeratorActionResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
