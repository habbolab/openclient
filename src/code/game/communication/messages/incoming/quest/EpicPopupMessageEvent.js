var EpicPopupMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EpicPopupMessageEvent");
  }
  constructor(e) {
    super(e, EpicPopupMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
