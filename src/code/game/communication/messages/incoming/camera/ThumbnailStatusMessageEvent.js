var ThumbnailStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ThumbnailStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, ThumbnailStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
