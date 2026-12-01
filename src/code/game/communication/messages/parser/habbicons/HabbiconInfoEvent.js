var HabbiconInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabbiconInfoEvent");
  }
  constructor(e) {
    super(e, HabbiconInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
