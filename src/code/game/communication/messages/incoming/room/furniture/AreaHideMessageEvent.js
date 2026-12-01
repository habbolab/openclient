var AreaHideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AreaHideMessageEvent");
  }
  constructor(e) {
    super(e, AreaHideMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
