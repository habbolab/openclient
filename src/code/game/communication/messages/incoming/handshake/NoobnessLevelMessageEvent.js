var NoobnessLevelMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoobnessLevelMessageEvent");
  }
  constructor(callback) {
    super(callback, NoobnessLevelMessageEventMessageParser);
  }
  get noobnessLevel() {
    return this._parser.noobnessLevel;
  }
};
