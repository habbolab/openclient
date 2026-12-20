var WiredErrorLogsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredErrorLogsEvent");
  }
  constructor(callback) {
    super(callback, WiredErrorLogsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
