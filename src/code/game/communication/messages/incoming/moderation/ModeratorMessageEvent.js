var ModeratorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorMessageEvent");
  }
  constructor(callback) {
    super(callback, ModeratorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
