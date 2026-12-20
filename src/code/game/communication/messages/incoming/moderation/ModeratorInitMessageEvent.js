var ModeratorInitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorInitMessageEvent");
  }
  constructor(callback) {
    super(callback, ModeratorInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
