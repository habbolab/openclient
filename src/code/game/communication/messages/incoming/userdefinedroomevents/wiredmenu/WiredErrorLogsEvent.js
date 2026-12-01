var WiredErrorLogsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredErrorLogsEvent");
  }
  constructor(e) {
    super(e, WiredErrorLogsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
