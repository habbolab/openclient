var NoobnessLevelMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoobnessLevelMessageEvent");
  }
  constructor(e) {
    super(e, NoobnessLevelMessageEventMessageParser);
  }
  get noobnessLevel() {
    return this._parser.noobnessLevel;
  }
};
