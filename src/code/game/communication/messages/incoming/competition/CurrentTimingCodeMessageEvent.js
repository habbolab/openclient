var CurrentTimingCodeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CurrentTimingCodeMessageEvent");
  }
  constructor(e) {
    super(e, CurrentTimingCodeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
