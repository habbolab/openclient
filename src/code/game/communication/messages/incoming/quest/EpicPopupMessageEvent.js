var EpicPopupMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EpicPopupMessageEvent");
  }
  constructor(callback) {
    super(callback, EpicPopupMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
