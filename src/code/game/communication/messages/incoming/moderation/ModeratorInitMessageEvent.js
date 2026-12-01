var ModeratorInitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorInitMessageEvent");
  }
  constructor(e) {
    super(e, ModeratorInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
