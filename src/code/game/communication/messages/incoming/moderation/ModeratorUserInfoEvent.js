var ModeratorUserInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorUserInfoEvent");
  }
  constructor(callback) {
    super(callback, ModeratorUserInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
