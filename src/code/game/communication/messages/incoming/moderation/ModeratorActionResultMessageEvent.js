var ModeratorActionResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorActionResultMessageEvent");
  }
  constructor(callback) {
    super(callback, ModeratorActionResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
