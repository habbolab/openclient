var HabbiconInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabbiconInfoEvent");
  }
  constructor(callback) {
    super(callback, HabbiconInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
