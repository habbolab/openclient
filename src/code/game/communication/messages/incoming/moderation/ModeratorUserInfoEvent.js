var ModeratorUserInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorUserInfoEvent");
  }
  constructor(e) {
    super(e, ModeratorUserInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
