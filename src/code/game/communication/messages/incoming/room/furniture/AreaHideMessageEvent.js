var AreaHideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AreaHideMessageEvent");
  }
  constructor(callback) {
    super(callback, AreaHideMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
