var Game2StageStillLoadingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageStillLoadingMessageEvent");
  }
  constructor(e) {
    super(e, Game2StageStillLoadingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
