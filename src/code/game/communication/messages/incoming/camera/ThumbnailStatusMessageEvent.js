var ThumbnailStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ThumbnailStatusMessageEvent");
  }
  constructor(e) {
    super(e, ThumbnailStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
